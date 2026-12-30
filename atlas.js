// Every song's world in one list
import {REALMS,beastFor} from './realms.js?v=4';
import one from './w1.js?v=4';
import two from './w2.js?v=4';
import three from './w3.js?v=4';
import four from './w4.js?v=4';
for(const [id,w] of [...one,...two,...three,...four])REALMS[id]=w;
export {REALMS,beastFor};
