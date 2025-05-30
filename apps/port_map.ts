const base_port: number = parseInt(process.env.PORT || '3000');
const port_map = {
  APP: base_port,
  SERVICE_WMTS: base_port + 1,
  SERVICE_WMS: base_port + 2,
  SERVICE_WFS: base_port + 3,
  SERVICE_MRT: base_port + 4,
  SERVICE_VTS: base_port + 5,
};

export { port_map };
