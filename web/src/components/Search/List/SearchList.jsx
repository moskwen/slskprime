import { t } from '../../../lib/i18n';
import ErrorSegment from '../../Shared/ErrorSegment';
import Switch from '../../Shared/Switch';
import SearchListRow from './SearchListRow';
import React,{useMemo} from 'react';
import {useViewState} from '../../../lib/viewState';
import { Button,Card, Icon, Input,Loader, Table } from 'semantic-ui-react';

const SearchList = ({
  connecting = false,
  error = undefined,
  onRemove = () => {},
  onStop = () => {},
  searches = {},
}) => {
  const [query,setQuery]=useViewState('search-history:filter',''),[page,setPage]=useViewState('search-history:page',1);
  const matching=useMemo(()=>Object.values(searches).filter(search=>(search.searchText||'').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>new Date(b.startedAt)-new Date(a.startedAt)),[searches,query]);
  const pages=Math.max(1,Math.ceil(matching.length/50)),current=Math.min(page,pages),shown=matching.slice((current-1)*50,current*50);
  return (
    <Card
      className="search-list-card"
      raised
    >
      <Card.Content>
        <div className="history-toolbar"><strong>{t('Search history')} <small>{matching.length}</small></strong><Input size="small" icon="filter" aria-label={t('Filter search history')} placeholder={t('Filter search history')} value={query} onChange={(_,data)=>{setQuery(data.value);setPage(1);}}/></div>
        <div className="search-list-wrapper">
          <Switch
            connecting={
              connecting && (
                <Loader
                  active
                  inline="centered"
                  size="small"
                />
              )
            }
            error={error && <ErrorSegment caption={error} />}
          >
            <Table
              className="unstackable"
              size="large"
            >
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell className="search-list-action">
                    <Icon name="info circle" />
                  </Table.HeaderCell>
                  <Table.HeaderCell className="search-list-phrase">{t("Search")}</Table.HeaderCell>
                  <Table.HeaderCell className="search-list-files">{t("Files")}</Table.HeaderCell>
                  <Table.HeaderCell className="search-list-locked">{t("Locked")}</Table.HeaderCell>
                  <Table.HeaderCell className="search-list-responses">{t("Responses")}</Table.HeaderCell>
                  <Table.HeaderCell className="search-list-started">{t("Ended")}</Table.HeaderCell>
                  <Table.HeaderCell className="search-list-action" />
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {shown.map((search) => (
                    <SearchListRow
                      key={search.id}
                      onRemove={onRemove}
                      onStop={onStop}
                      search={search}
                    />
                  ))}
              </Table.Body>
            </Table>
          </Switch>
        </div>
        <div className="classic-transfer-footer"><span>{t('{0} searches',[matching.length])}</span><div><Button size="mini" icon="arrow left" aria-label={t('Previous')} disabled={current<=1} onClick={()=>setPage(current-1)}/>{current} / {pages}<Button size="mini" icon="arrow right" aria-label={t('Next')} disabled={current>=pages} onClick={()=>setPage(current+1)}/></div></div>
      </Card.Content>
    </Card>
  );
};

export default SearchList;
