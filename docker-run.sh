docker run -it \
  --restart=always  \
  -v ./data_dir:/app/data_dir   \
  -v ./public:/app/public   \
  -v ./dist_ncc:/app/dist_ncc   \
  -w /app   \
  -e TZ=Asia/Shanghai   \
  -e LD_LIBRARY_PATH=/app/dist_ncc/Bin/Ubuntu_x64   \
  -e NODE_ENV=production  \
  -e DATA_DIR=/app/data_dir \
  -e PUBLIC_DIR=/app/public \
  -e PORT=3000    \
  -p "3333:3000"  \
  tileserver-base \
  sh -c	\
'
if ! which -- "${1}"; then
  # first arg is not an executable
  if [ -e /tmp/.X99-lock ]; then rm /tmp/.X99-lock -f; fi
  export DISPLAY=:99
  Xvfb "${DISPLAY}" -nolisten unix &
  exec node dist_ncc/index.js "$@"
fi

exec "$@"
'

