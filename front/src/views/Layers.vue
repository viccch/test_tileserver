<!-- src/views/Layers.vue -->
<template>
  <div class="container">
    <aside class="sidebar">
      <div class="card" @click="currentView = 'TERRAIN'">TERRAIN</div>
      <div class="card" @click="currentView = 'MODEL'">MODEL</div>
      <div class="card" @click="currentView = 'MRT'">MRT</div>
      <div class="card" @click="currentView = 'VTS'">VT(Styles)</div>
      <div class="card" @click="currentView = 'VTSD'">VT(Data)</div>
      <div class="card" @click="currentView = 'WMTS'">WMTS</div>
      <div class="card" @click="currentView = 'WMS'">WMS</div>
      <div class="card" @click="currentView = 'WFS'">WFS</div>
    </aside>
    <main class="content">
      <component :is="currentView"></component>
    </main>
  </div>
</template>

<script>
import WMTS from '../components/Layers/WMTS.vue';
import WMS from '../components/Layers/WMS.vue';
import WFS from '../components/Layers/WFS.vue';
import VTS from '../components/Layers/VTS.vue';
import VTSD from '../components/Layers/VTSD.vue';
import MRT from '../components/Layers/MRT.vue';
import MODEL from '../components/Layers/MODEL.vue';
import TERRAIN from '../components/Layers/TERRAIN.vue';

export default {
  name: 'Layers',
  data() {
    return {
      currentView: 'WMTS',
    };
  },
  components: {
    WMTS,
    WMS,
    WFS,
    VTS,
    VTSD,
    MRT,
    MODEL,
    TERRAIN,
  },
};
</script>

<style scoped>
.container {
  display: flex;
}
.sidebar {
  min-width: 80px;
  height: 95vh;
  overflow: hidden;
  background-color: #f4f4f4;
  padding: 0px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.card {
  width: 100%;
  padding: 0px;
  margin: 2px 0;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  text-align: center;
  cursor: pointer;
  transition: background-color 0.3s ease;
  user-select: none;
}
.card:hover {
  background-color: #e0e0e0;
}
.content {
  flex: 1;
  padding: 20px;
}
</style>
