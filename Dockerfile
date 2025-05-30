FROM ubuntu:24.10

ENV TZ=Asia/Shanghai
RUN   apt-get -qq update; \
    apt-get install -y nodejs \ 
    libnode115 \
    libgl1 \
    libopengl0 \
    libcurl4 \
    libjpeg8 \
    libwebp7\
    # xkb-data \
    xvfb ;\
    apt-get -y --purge autoremove; \
    apt-get clean; \
    rm -rf /var/lib/apt/lists/*;

# note: libicu70 and libpng1.6.37 are not available in the ubuntu 24.10 repository
