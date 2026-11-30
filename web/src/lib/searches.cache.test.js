import * as searches from './searches';import api from './api';import {getToken} from './token';
jest.mock('./api',()=>({get:jest.fn()}));jest.mock('./token',()=>({getToken:jest.fn()}));
test('completed response cache avoids refetching and is isolated to the current authenticated session',async()=>{
 const data=[{username:'peer',files:[{filename:'one.flac',size:1}]}];api.get.mockResolvedValue({data});getToken.mockReturnValue('session-one');
 expect(await searches.getResponses({id:'cache-test',cache:true})).toBe(data);expect(await searches.getResponses({id:'cache-test',cache:true})).toBe(data);expect(api.get).toHaveBeenCalledTimes(1);
 getToken.mockReturnValue('session-two');await searches.getResponses({id:'cache-test',cache:true});expect(api.get).toHaveBeenCalledTimes(2);
});
