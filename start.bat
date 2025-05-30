

set PORT=3000
set NODE_ENV=prod
set DATA_DIR=./data_dir
set PUBLIC_DIR=./public

start "http://127.0.0.1:%PORT%"
node.exe dist_ncc\index.js

pause
