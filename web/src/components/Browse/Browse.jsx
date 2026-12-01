import { t } from '../../lib/i18n';
/*
 * Copyright (c) 2026 slskprime contributors.
 * Modified: independent branding, English UI, compact design and browser-local discovery tools.
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 * This program is distributed WITHOUT ANY WARRANTY; without even the implied
 * warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 * See the GNU Affero General Public License for more details.
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see https://www.gnu.org/licenses/.
 * This program is distributed with Additional Terms pursuant to Section 7
 * of the AGPLv3. See the LICENSE file for the complete terms and conditions.
 */
import './Browse.css';
import * as users from '../../lib/users';
import PlaceholderSegment from '../Shared/PlaceholderSegment';
import DirectoryTree from './DirectoryTree';
import Selection,{folderFiles} from './Selection';
import ClassicContextMenu from '../Shared/ClassicContextMenu';
import DownloadFolderDialog from '../Shared/DownloadFolderDialog';
import PrivateMessageComposer from '../Shared/PrivateMessageComposer';
import {isFavorite,toggleFavorite} from '../StudioFavorites';
import {urlBase} from '../../config';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Button,Card, Icon, Input, Loader, Segment } from 'semantic-ui-react';

const openBrowseDb = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open('slskd-browse', 1);
    req.onupgradeneeded = ({ target }) =>
      target.result.createObjectStore('browse');
    req.onsuccess = ({ target }) => resolve(target.result);
    req.onerror = ({ target }) => reject(target.error);
  });

const idbPut = async (key, value) => {
  const db = await openBrowseDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction('browse', 'readwrite');
    tx.objectStore('browse').put(value, key);
    tx.oncomplete = resolve;
    tx.onerror = ({ target }) => reject(target.error);
  });
};

const idbGet = async (key) => {
  const db = await openBrowseDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction('browse').objectStore('browse').get(key);
    req.onsuccess = ({ target }) => resolve(target.result ?? null);
    req.onerror = ({ target }) => reject(target.error);
  });
};

const formatBrowseSummary = ({
  directories,
  files,
  lockedDirectories,
  lockedFiles,
}) =>
  `${files + lockedFiles} files in ${directories + lockedDirectories} ` +
  `directories (including ${lockedFiles} files in ${lockedDirectories} locked directories)`;

const initialState = {
  browseError: undefined,
  browseLoading: false,
  browseState: 'idle',
  browseStatus: 0,
  directories: [],
  info: {
    directories: 0,
    files: 0,
    lockedDirectories: 0,
    lockedFiles: 0,
  },
  interval: undefined,
  selected: null,
  separator: '\\',
  tree: [],
  username: '',
};

// Keep up to ten browsed users while navigating between the main tabs.
const browseSessions = new Map();
export class Browse extends Component {
  constructor(props) {
    super(props);

    this.state = {...initialState,treeMenu:null,folderPreview:null,messageUser:null};
    this.sessions = browseSessions;
    this.directoryTreeRef = React.createRef();
  }

  componentDidMount() {
    this.fetchStatus();
    (async () => {
      await this.loadState();
      this.setState(
        { interval: window.setInterval(this.fetchStatus, 500) },
        () => this.saveState(),
      );
    })();

    if (this.props.location.state?.user) {
      this.setState({ username: this.props.location.state.user }, () => this.browse(this.props.location.state.user));
    }


  }

  componentDidUpdate(previousProps) {
    const next=this.props.location.state;
    if(next?.user && this.props.location.key!==previousProps.location.key){this.browse(next.user);}
  }

  componentWillUnmount() {
    clearInterval(this.state.interval);
    this.setState({ interval: undefined });

  }

  browse = async (requestedUsername,force=false) => {
    const username = typeof requestedUsername === 'string' ? requestedUsername : this.inputtext.inputRef.current.value;
    if(this.state.browseState==='pending')return;
    if(this.state.username&&this.state.browseState==='complete')this.sessions.set(this.state.username,{...this.state});
    const cached=force?null:this.sessions.get(username);
    if(cached){this.setState({...cached,interval:this.state.interval},()=>{this.saveState();const path=this.props.location.state?.user===username?this.props.location.state?.directory:undefined;if(path)this.handleDirectoryNavigate(path);});return;}
    this.inputtext.inputRef.current.value = username;
    this.setState({ browseError: undefined, browseState: 'pending', username });

    try {
      const response = await users.browse({ username });
      let { directories } = response;
      const { lockedDirectories } = response;

      // detect the path separator from the first directory name we see
      let separator;
      const directoryCount = directories.length;
      const fileCount = directories.reduce((accumulator, directory) => {
        if (!separator) {
          if (directory.name.includes('\\')) separator = '\\';
          else if (directory.name.includes('/')) separator = '/';
        }

        return accumulator + directory.fileCount;
      }, 0);

      const lockedDirectoryCount = lockedDirectories.length;
      const lockedFileCount = lockedDirectories.reduce(
        (accumulator, directory) => accumulator + directory.fileCount,
        0,
      );

      directories = directories.concat(
        lockedDirectories.map((d) => ({ ...d, locked: true })),
      );

      this.setState({
        directories,
        info: {
          directories: directoryCount,
          files: fileCount,
          lockedDirectories: lockedDirectoryCount,
          lockedFiles: lockedFileCount,
        },
        separator,
        tree: this.getDirectoryTree({ directories, separator }),
      });

      this.setState({ browseError: undefined, browseState: 'complete', selected:null }, () => {
        const requested=this.props.location.state?.user===username?this.props.location.state?.directory:undefined;
        const node=(requested&&this.findDirectoryByPath(requested,this.state.tree))||this.state.tree[0];
        if(node){this.selectDirectory(node);if(requested)setTimeout(()=>this.handleDirectoryNavigate(requested),0);}
        this.saveState();
        setTimeout(() => this.saveTree(), 0);
      });
    } catch (error) {
      this.setState({ browseError: error, browseState: 'error' });
    }
  };

  clear = () => {
    this.setState({...initialState,interval:this.state.interval}, () => {
      this.saveTree();
      this.saveState();
      this.inputtext.focus();
    });
  };

  keyUp = (event) => (event.key === 'Escape' ? this.clear() : '');

  saveTree = async () => {
    try {
      const { directories, info, separator, username } = this.state;
      await idbPut('current', { directories, info, separator, username });
    } catch (error) {
      console.error(error);
    }
  };

  saveState = () => {
    if(this.state.username&&this.state.browseState==='complete'){
      this.sessions.delete(this.state.username);this.sessions.set(this.state.username,{...this.state});
      const fileCount=()=>[...this.sessions.values()].reduce((sum,entry)=>sum+(entry.info?.files||0)+(entry.info?.lockedFiles||0),0);
      while(this.sessions.size>1&&(this.sessions.size>10||fileCount()>250000))this.sessions.delete(this.sessions.keys().next().value);
    }
    this.inputtext.inputRef.current.value = this.state.username;
    this.inputtext.inputRef.current.disabled =
      this.state.browseState === 'pending';

    try {
      const { browseError, browseState, info, selected, separator, username } =
        this.state;
      localStorage.setItem(
        'slskd-browse-state',
        JSON.stringify({
          browseError,
          browseState,
          info,
          selected,
          separator,
          username,
        }),
      );
    } catch (error) {
      console.error(error);

      // most likely cause is a huge file selection blowing past
      // localStorage's per-origin quota; the MAX_SELECTED_FILES cap in
      // Selection.jsx should prevent this in practice, but fall back to a
      // clear message rather than silently failing to save
      const isQuotaError =
        error.name === 'QuotaExceededError' || error.code === 22;
      if (isQuotaError) {
        toast.error(
          t("Selection is too large to save — try selecting fewer files."),
        );
      }
    }
  };

  loadState = async () => {
    if (this.props.location.state?.user) {
      return;
    }

    try {
      const metaStr = localStorage.getItem('slskd-browse-state');
      const meta = metaStr ? JSON.parse(metaStr) : null;

      if (meta?.username) {
        this.setState({ browseLoading: true, username: meta.username }, () => {
          this.inputtext.inputRef.current.value = meta.username;
        });
      }

      const cached=this.sessions.get(meta?.username);
      if(cached){this.setState({...cached,browseLoading:false});return;}
      const saved = await idbGet('current');

      if (!saved && !meta) {
        this.setState({ browseLoading: false });
        return;
      }

      const directories = saved?.directories ?? [];
      const separator = saved?.separator ?? meta?.separator ?? '\\';
      const tree = directories.length
        ? this.getDirectoryTree({ directories, separator })
        : [];

      this.setState({
        ...meta,
        ...(saved
          ? { info: saved.info, separator, username: saved.username }
          : {}),
        browseLoading: false,
        directories,
        tree,
      });
    } catch (error) {
      console.error(error);
      this.setState({ browseLoading: false });
    }
  };

  fetchStatus = async () => {
    const { browseState, username } = this.state;
    if (browseState !== 'pending') {
      return;
    }

    const response = await users.getBrowseStatus({ username });
    this.setState({ browseStatus: response.data });
  };

  getDirectoryTree = ({ directories, separator }) => {
    if (!directories.length || directories[0].name === undefined) {
      return [];
    }

    // group each directory under its parent path in a single O(N) pass
    const byParent = new Map();
    const nameSet = new Set();

    for (const d of directories) {
      nameSet.add(d.name);
      const lastSep = d.name.lastIndexOf(separator);
      const parentKey = lastSep === -1 ? '' : d.name.slice(0, lastSep);
      let bucket = byParent.get(parentKey);
      if (!bucket) {
        bucket = [];
        byParent.set(parentKey, bucket);
      }

      bucket.push(d);
    }

    // roots are directories whose parent path isn't itself in the list
    const roots = directories.filter((d) => {
      const lastSep = d.name.lastIndexOf(separator);
      const parentKey = lastSep === -1 ? '' : d.name.slice(0, lastSep);
      return !nameSet.has(parentKey);
    });

    // recursively build the tree, computing file/directory counts along the way
    const buildNode = (dir) => {
      const children = (byParent.get(dir.name) || []).map(buildNode);
      return {
        ...dir,
        children,
        totalDirectoryCount:
          children.length +
          children.reduce((s, c) => s + c.totalDirectoryCount, 0),
        totalFileCount:
          (dir.files?.length ?? 0) +
          children.reduce((s, c) => s + c.totalFileCount, 0),
      };
    };

    return roots.map(buildNode);
  };

  findDirectoryByPath = (path, nodes) => {
    for (const node of nodes) {
      if (node.name === path) {
        return node;
      }

      const found = this.findDirectoryByPath(path, node.children || []);

      if (found) {
        return found;
      }
    }

    return null;
  };

  selectDirectory = (directory) => {
    this.setState(
      {
        selected: {
          directoryName: directory.name,
          files: [],
          subdirectory: directory.children?.[0]?.name ?? null,
        },
      },
      () => this.saveState(),
    );
  };

  handleStateChange = ({ files, subdirectory }) => {
    this.setState(
      (prevState) => ({
        selected: { ...prevState.selected, files, subdirectory },
      }),
      () => this.saveState(),
    );
  };

  handleDirectoryNavigate = (path) => {
    this.directoryTreeRef.current?.navigateToDirectory(path);
  };

  renderDirectoryAction = (dir) => (
    <Icon
      link
      name="share"
      onClick={() => this.handleDirectoryNavigate(dir.name)}
      title={t("Navigate to this directory")}
    />
  );

  handleDeselectDirectory = () => {
    this.setState({ selected: null }, () => this.saveState());
  };

  renderUsernameBar() {
    const { browseState } = this.state;
    const pending = browseState === 'pending';

    return (
      <Segment
        className="browse-segment"
        raised
      >
        <div className="browse-segment-icon">
          <Icon
            name="folder open"
            size="big"
          />
        </div>
        <Input
          action={{icon:'search',onClick:this.browse,disabled:pending}}
          className="search-input"
          disabled={pending}
          input={
            <input
              data-lpignore="true"
              placeholder={t("Username")}
              type="search"
            />
          }
          loading={pending}
          onKeyUp={(event) => (event.key === 'Enter' ? this.browse() : '')}
          placeholder={t("Username")}
          ref={(input) => (this.inputtext = input)}
          size="small"
        />
        <Button size="small" icon="refresh" title={t('Refresh')} disabled={pending||!this.state.username} onClick={()=>this.browse(this.state.username,true)}/>
      </Segment>
    );
  }

  renderTreeAndSelection(selectedDirectory) {
    const { info, selected, separator, tree, username } = this.state;

    return (
      <div className="browse-container">
        <Card
          className="browse-tree-card"
          raised
        >
          <Card.Content>
            <Card.Header>
              <Icon
                color="green"
                name="circle"
              />
              {username}
            </Card.Header>
            <Card.Meta className="browse-meta">
              <span>{formatBrowseSummary(info)}</span>
            </Card.Meta>
            <div className="browse-tree-wrapper">
              <DirectoryTree key={username} stateKey={username}
                onContextMenu={(event,node)=>{event.preventDefault();const box=event.currentTarget.getBoundingClientRect();this.setState({treeMenu:{x:event.clientX||box.left+40,y:event.clientY||box.top,node}});}}
                onSelect={(_, value) => this.selectDirectory(value)}
                ref={this.directoryTreeRef}
                selectedDirectoryName={selected?.directoryName}
                tree={tree}
              />
            </div>
          </Card.Content>
        </Card>
        {selectedDirectory && (
          <Selection
            key={username}
            defaultSelectedFiles={selected.files}
            defaultSubdirectory={selected.subdirectory}
            directorySuffix={this.renderDirectoryAction}
            locked={selectedDirectory.locked}
            name={selected.directoryName}
            node={selectedDirectory}
            onClose={this.handleDeselectDirectory}
            onDirectoryNavigate={this.handleDirectoryNavigate}
            onStateChange={this.handleStateChange}
            separator={separator}
            username={username}
          />
        )}
      </div>
    );
  }

  renderResults(selectedDirectory) {
    const { browseError, browseLoading, tree, username } = this.state;

    if (browseError) {
      return <span className="browse-error">{t("Failed to browse {0}", [username])}</span>;
    }

    const emptyTree = !(tree && tree.length > 0);
    if (emptyTree) {
      return browseLoading ? (
        <Loader
          active
          className="search-loader"
          inline="centered"
          size="big"
        >{t("Loading saved results")}</Loader>
      ) : (
        <PlaceholderSegment
          caption={t("User is not sharing any files")}
          icon="folder open"
        />
      );
    }

    return this.renderTreeAndSelection(selectedDirectory);
  }

  render() {
    const { browseState, browseStatus, selected, tree } = this.state;
    const selectedDirectory = selected
      ? this.findDirectoryByPath(selected.directoryName, tree)
      : null;
    const pending = browseState === 'pending';
    const treeMenuNode=this.state.treeMenu?.node;

    return (
      <div className="search-container classic-browse">
        <ClassicContextMenu username={this.state.username} position={this.state.treeMenu} title={this.state.treeMenu?.node.name} onClose={()=>this.setState({treeMenu:null})} items={this.state.treeMenu?[
          {label:t('Open folder'),action:()=>this.handleDirectoryNavigate(treeMenuNode.name)},
          {label:t('Download folder'),disabled:treeMenuNode.locked,action:()=>{const node=treeMenuNode;this.setState({folderPreview:{directory:node.name,files:folderFiles(node,this.state.separator)}});}},
          {label:t('Send Private Message'),action:()=>this.setState({messageUser:this.state.username})},
          {label:t('Add user'),disabled:isFavorite(this.state.username),action:()=>{if(!isFavorite(this.state.username))toggleFavorite(this.state.username);}},
          {label:t('User information'),action:()=>this.props.history.push({pathname:`${urlBase}/user-info`,state:{user:this.state.username}})}
        ]:[]}/>
        {this.state.folderPreview&&<DownloadFolderDialog username={this.state.username} directory={this.state.folderPreview.directory} files={this.state.folderPreview.files} onClose={()=>this.setState({folderPreview:null})}/>}
        {this.state.messageUser&&<PrivateMessageComposer username={this.state.messageUser} onClose={()=>this.setState({messageUser:null})}/>}

        <nav className="classic-browse-tabs" aria-label={t('Open users')}>
          {[...new Set([...this.sessions.keys(),this.state.username])].filter(Boolean).map(name=><button type="button" key={name} aria-pressed={name===this.state.username} disabled={pending} onClick={()=>this.browse(name)}>{name}</button>)}
        </nav>
        {this.renderUsernameBar()}
        {pending ? (
          <Loader
            active
            className="search-loader"
            inline="centered"
            size="big"
          >{t("Downloaded {0}% of Response", [Math.round(browseStatus.percentComplete || 0)])}</Loader>
        ) : (
          <div>{this.renderResults(selectedDirectory)}</div>
        )}
      </div>
    );
  }
}

export default withRouter(Browse);
