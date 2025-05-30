<template>
  <div class="content">
    <h2>发布服务</h2>
    <select v-model="selectedService">
      <option value="wmts">发布WMTS</option>
      <option value="wms">发布WMS</option>
      <option value="wfs">发布WFS</option>
      <option value="mrt">发布MRT</option>
      <!-- <option value="mrt">发布影像</option> -->
      <option value="terrain">发布地形</option>
      <option value="model">发布模型</option>
    </select>

    <div>
      <WMTS v-if="selectedService === 'wmts'" />
      <WMS v-if="selectedService === 'wms'" />
      <WFS v-if="selectedService === 'wfs'" />
      <MRT v-if="selectedService === 'mrt'" />
      <TERRAIN v-if="selectedService === 'terrain'" />
      <MODEL v-if="selectedService === 'model'" />
    </div>
  </div>
</template>

<script>
import MODEL from '@/components/AddService/MODEL.vue';
import TERRAIN from '@/components/AddService/TERRAIN.vue';
import MRT from '@/components/AddService/MRT.vue';
import WFS from '@/components/AddService/WFS.vue';
import WMS from '@/components/AddService/WMS.vue';
import WMTS from '@/components/AddService/WMTS.vue';
export default {
  name: 'AddService',
  components: {
    WMTS,
    WMS,
    WFS,
    MRT,
    TERRAIN,
    MODEL,
  },
  data() {
    return {
      selectedService: 'wmts',
    };
  },
};
</script>

<style scoped>
.content {
  margin-top: 20px;
  margin-left: 20px;
}
</style>
