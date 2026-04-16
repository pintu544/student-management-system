import './config/bootstrap-env';

import { createApp } from './app';
import { loadEnv } from './config/env';

const env = loadEnv();
const app = createApp({ env });

app.listen(env.PORT, () => {
  console.log(`API server listening on http://localhost:${env.PORT}`);
});
