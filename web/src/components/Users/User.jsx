import React,{useState} from 'react';
import ClassicContextMenu from '../Shared/ClassicContextMenu';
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
import { Link } from 'react-router-dom';
import { urlBase } from '../../config';
import { Button, Icon, Item } from 'semantic-ui-react';

const ImagePlaceholder = () => (
  <div className="users-picture-placeholder ui small image">
    <Icon
      name="camera"
      size="big"
    />
  </div>
);

const Presence = ({ presence }) => {
  const colors = {
    Away: 'yellow',
    Online: 'green',
  };

  return (
    <Icon
      color={colors[presence] || 'grey'}
      name="circle"
    />
  );
};

const FreeUploadSlot = ({ hasFreeUploadSlot }) => (
  <Icon
    color={hasFreeUploadSlot==null?'grey':hasFreeUploadSlot?'green':'red'}
    name={hasFreeUploadSlot==null?'question':hasFreeUploadSlot?'check':'close'}
  />
);

const User = ({
  address,
  description,
  hasPicture,
  hasFreeUploadSlot,
  picture,
  port,
  presence,
  queueLength,
  uploadSlots,
  username,
}) => {const [menu,setMenu]=useState(null);return (
  <><ClassicContextMenu username={username} position={menu} title={username} onClose={()=>setMenu(null)} items={[]}/><Item onContextMenu={event=>{event.preventDefault();setMenu({x:event.clientX,y:event.clientY});}}>
    {hasPicture ? (
      <Item.Image
        size="small"
        src={`data:image;base64,${picture}`}
      />
    ) : (
      <ImagePlaceholder />
    )}

    <Item.Content>
      <Item.Header as="a">
        <Presence presence={presence} />
        {username}
      </Item.Header>
      <Item.Meta>{t("Free Upload Slot:") + " "}<FreeUploadSlot hasFreeUploadSlot={hasFreeUploadSlot} />{t(", Total Upload Slots:") + " "}{uploadSlots??'—'}{t(", Queue Length:") + " "}{queueLength??'—'}{t(", IP Address:") + " "}{address??'—'}{t(", Port:") + " "}{port??'—'}
      </Item.Meta>
      <Item.Description>{description || t("No description.")}</Item.Description>
      <Button as={Link} to={{pathname: `${urlBase}/browse`, state:{user:username}}} color="green" icon="folder open outline" content={t("Browse files")} style={{marginTop:16}} />
      <Button icon="ellipsis horizontal" content={t("Actions")} onClick={event=>{const box=event.currentTarget.getBoundingClientRect();setMenu({x:box.left,y:box.bottom});}} style={{marginTop:16}}/>
    </Item.Content>
  </Item></>
);};

export default User;
