import {transferProgress,transferEta,formatEta,transferReason} from './transferPresentation';
test('progress is bounded, success is complete, and queued transfers do not claim an ETA',()=>{
 expect(transferProgress({size:100,bytesTransferred:120})).toBe(100);
 expect(transferProgress({size:100,bytesTransferred:25})).toBe(25);
 expect(transferProgress({state:'Completed, Succeeded'})).toBe(100);
 expect(transferEta({state:'Queued, Remotely',size:100,averageSpeed:1})).toBe('—');
 expect(transferEta({state:'InProgress',size:100,bytesTransferred:40,averageSpeed:2})).toBe('30s');
 expect(formatEta(Infinity)).toBe('—');
});
test('peer reason exposes only the first message line, not a stack trace',()=>{expect(transferReason({exception:{message:'Rejected by peer\nstack trace'}})).toBe('Rejected by peer');expect(transferReason({})).toBe('');});
