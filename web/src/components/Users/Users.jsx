import { t } from '../../lib/i18n';
import './Users.css';
import { activeUserInfoKey } from '../../config';
import * as users from '../../lib/users';
import PlaceholderSegment from '../Shared/PlaceholderSegment';
import User from './User';
import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, Icon, Input, Item, Loader, Message, Segment } from 'semantic-ui-react';

const Users = () => {
  const location = useLocation();
  const inputRef = useRef();
  const requestedUser=useRef();
  const [user, setUser] = useState();
  const [attempt,setAttempt]=useState(0);
  const [usernameInput, setUsernameInput] = useState();
  const [selectedUsername, setSelectedUsername] = useState(undefined);
  // eslint-disable-next-line react/hook-use-state
  const [{ error, fetching }, setStatus] = useState({
    error: undefined,
    fetching: false,
  });

  const setInputText = (text) => {
    inputRef.current.inputRef.current.value = text;
  };

  const setInputFocus = () => {
    inputRef.current.focus();
  };

  const clear = () => {
    localStorage.removeItem(activeUserInfoKey);
    setSelectedUsername(undefined);
    setUser(undefined);
    requestedUser.current=undefined;
    setUsernameInput('');
    setStatus({error:undefined,fetching:false});
    setInputText('');
    setInputFocus();
  };

  useEffect(() => {
    const storedUsername =
      location.state?.user || localStorage.getItem(activeUserInfoKey);

    if (storedUsername !== undefined) {
      setSelectedUsername(storedUsername);
      setInputText(storedUsername);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedUsername) return;
    let cancelled=false,remaining=3,failures=0;
    if(requestedUser.current!==selectedUsername){setUser({});requestedUser.current=selectedUsername;}
    setStatus({error:undefined,fetching:true});
    localStorage.setItem(activeUserInfoKey,selectedUsername);
    for(const request of [users.getInfo,users.getStatus,users.getEndpoint]) {
      Promise.resolve().then(()=>request({username:selectedUsername})).then(result=>{
        if(!cancelled)setUser(previous=>({...previous,...result.data}));
      }).catch(()=>{failures++;}).finally(()=>{
        remaining--;
        if(!cancelled)setStatus({error:failures>0,fetching:remaining>0});
      });
    }
    return()=>{cancelled=true;};
  }, [selectedUsername,attempt]);

  return (
    <div className="users-container">
      <Segment
        className="users-segment"
        raised
      >
        <div className="users-segment-icon">
          <Icon
            name="users"
            size="big"
          />
        </div>
        <Input
          action={
            (!selectedUsername
              ? {
                  icon: 'search',
                  onClick: () => setSelectedUsername(usernameInput),
                }
              : { color: 'red', icon: 'x', onClick: clear })
          }
          className="users-input"
          input={
            <input
              data-lpignore="true"
              disabled={Boolean(selectedUsername)}
              placeholder={t("Username")}
              type="search"
            />
          }
          loading={fetching}
          onChange={(event) => setUsernameInput(event.target.value)}
          onKeyUp={(event) =>
            event.key === 'Escape'?clear():event.key === 'Enter'&&!selectedUsername ? setSelectedUsername(usernameInput) : ''
          }
          placeholder={t("Username")}
          ref={inputRef}
          size="big"
        />
      </Segment>
      <div>
          {error&&<Message warning role="status"><p>{t("Some user information is unavailable. You can still use the user actions.")}</p><Button size="small" icon="redo" content={t('Retry')} onClick={()=>setAttempt(value=>value+1)} disabled={fetching}/></Message>}
          {fetching&&<Loader active inline size="small"/>}
          {!selectedUsername ? (
            <PlaceholderSegment
              caption={t("No user info to display")}
              icon="users"
            />
          ) : (
            <Segment
              className="users-user"
              raised
            >
              <Item.Group>
                <User {...user} username={selectedUsername} />
              </Item.Group>
            </Segment>
          )}
        </div>
    </div>
  );
};

export default Users;
