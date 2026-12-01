import './Rooms.css';
import React, { useMemo,useState } from 'react';
import { Flag, Icon, List, Popup } from 'semantic-ui-react';

import {useHistory} from 'react-router-dom';
import {urlBase} from '../../config';
import {t} from '../../lib/i18n';
import {isFavorite,toggleFavorite} from '../StudioFavorites';
import ClassicContextMenu from '../Shared/ClassicContextMenu';
import PrivateMessageComposer from '../Shared/PrivateMessageComposer';
const getDetails = (user) => {
  return user.countryCode ?? '?';
};

const RoomUserList = ({ users }) => {
  const history=useHistory();const [menu,setMenu]=useState(null),[messageUser,setMessageUser]=useState(null);
  const openMenu=(event,username)=>{event.preventDefault();const box=event.currentTarget.getBoundingClientRect();setMenu({x:event.clientX||box.left+20,y:event.clientY||box.bottom,username});};
  const getFlag = (user) => {
    if (!(user || {}).countryCode)
      return (
        <Icon
          className="unknown-user-flag"
          name="question"
        />
      );

    return <Flag name={user.countryCode.toLowerCase()} />;
  };

  const sortedUsers = useMemo(() => {
    const filtered = [...users]
      .sort((a, b) => a.username.localeCompare(b.username))
      .reduce(
        (accumulator, user) => {
          (user.status === 'Online'
            ? accumulator.online
            : accumulator.offline
          ).push(user);
          return accumulator;
        },
        { offline: [], online: [] },
      );

    return [...filtered.online, ...filtered.offline];
  }, [users]);

  return (
    <><ClassicContextMenu username={menu?.username} position={menu} title={menu?.username} onClose={()=>setMenu(null)} items={menu?[
      {label:t('Browse files'),action:()=>history.push({pathname:`${urlBase}/browse`,state:{user:menu.username}})},
      {label:t('Send Private Message'),action:()=>setMessageUser(menu.username)},
      {label:t('Add user'),disabled:isFavorite(menu.username),action:()=>{if(!isFavorite(menu.username))toggleFavorite(menu.username);}},
      {label:t('User information'),action:()=>history.push({pathname:`${urlBase}/user-info`,state:{user:menu.username}})}
    ]:[]}/>{messageUser&&<PrivateMessageComposer username={messageUser} onClose={()=>setMessageUser(null)}/>}<List>
      {sortedUsers.map((user) => (
        <List.Item
          className={user.self ? 'room-user-self' : ''}
          key={user.username}
          tabIndex={0}
          onContextMenu={event=>openMenu(event,user.username)}
          onDoubleClick={()=>history.push({pathname:`${urlBase}/browse`,state:{user:user.username}})}
          onKeyDown={event=>{if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10'))openMenu(event,user.username);}}
        >
          <List.Content style={{ opacity: user.status === 'Online' ? 1 : 0.5 }}>
            <Popup
              content={getDetails(user)}
              trigger={getFlag(user)}
            />
            {user.username}
          </List.Content>
        </List.Item>
      ))}
    </List></>
  );
};

export default RoomUserList;
