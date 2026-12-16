import { Aedes } from 'aedes';
import { createServer } from 'aedes-server-factory';
for (const port of [9001, 9002]) { const a = await Aedes.createBroker(); const s = createServer(a, { ws: true }); s.listen(port, () => console.log('ws broker', port)); }
