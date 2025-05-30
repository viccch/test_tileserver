<!-- src/components/LayerList.vue -->
<template>
  <div>
    <h2>WMTS服务列表</h2>
    <input type="text" v-model="filterText" placeholder="输入关键字进行过滤" />
    <div class="layer-header">
      <div class="header-checkbox">
        <input type="checkbox" @change="toggleSelectAll" />
      </div>
      <div class="header-info">序号</div>
      <div class="header-info">数据名称</div>
      <div class="header-info">数据ID</div>
      <div class="header-links">预览</div>
      <div class="header-links">发布地址</div>
      <div class="header-info">操作</div>
    </div>
    <ul>
      <li v-for="(layer, index) in paginatedLayers" :key="index">
        <div class="layer-item">
          <input type="checkbox" v-model="selectedLayers" :value="layer.id" />
          <div class="layer-info">{{ index + 1 }}</div>
          <div class="layer-info">{{ layer.name }}</div>
          <div class="layer-info">{{ layer.id }}</div>
          <div class="layer-links">
            <a :href="layer.viewer.openlayers" target="_blank">OpenLayers</a><br />
            <a :href="layer.viewer.mapbox" target="_blank">Mapbox</a><br />
            <a :href="layer.viewer.maplibre" target="_blank">MapLibre</a>
          </div>
          <div class="layer-links">
            <a :href="layer.url.XYZ" @click.prevent="copyToClipboard(layer.url.XYZ)">XYZ</a><br />
            <a :href="layer.url.GetTile" @click.prevent="copyToClipboard(layer.url.GetTile)">GetTile</a><br />
            <a :href="layer.url.GetCapabilities" @click.prevent="copyToClipboard(layer.url.GetCapabilities)">GetCapabilities</a>
          </div>
          <div class="layer-info">
            <button @click="confirmDelete(layer)">删除</button>
          </div>
        </div>
      </li>
    </ul>
    <div>
      <button @click="prevPage" :disabled="currentPage === 1">上一页</button>
      <button @click="nextPage" :disabled="currentPage === totalPages">下一页</button>
      <span>第 {{ currentPage }} 页，共 {{ totalPages }} 页</span>
    </div>
    <!-- 删除确认对话框 -->
    <div v-if="showDeleteDialog" class="modal-overlay">
      <div class="modal-container">
        <h3>确认删除</h3>
        <p>你确定要删除这个图层吗？</p>
        <button @click="deleteLayer">确定</button>
        <button @click="showDeleteDialog = false">取消</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'WMTS',
  data() {
    return {
      layers: [],
      filterText: '',
      currentPage: 1,
      pageSize: 15,
      selectedLayers: [],
      showDeleteDialog: false,
      layerToDelete: null,
    };
  },
  computed: {
    totalPages() {
      return Math.ceil(this.filteredLayers.length / this.pageSize);
    },
    paginatedLayers() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.filteredLayers.slice(start, end);
    },
    filteredLayers() {
      return this.layers.filter((layer) => layer.id.includes(this.filterText) || layer.name.includes(this.filterText));
    },
  },
  methods: {
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
      }
    },
    handleImageError(event) {
      event.target.style.display = 'none';
      event.target.parentNode.style.background = '#f0f0f0';
      event.target.parentNode.innerHTML = 'No Image';
    },
    handleImageLoad(event) {
      event.target.style.display = 'block';
    },
    toggleSelectAll(event) {
      if (event.target.checked) {
        this.selectedLayers = this.filteredLayers.map((layer) => layer.id);
      } else {
        this.selectedLayers = [];
      }
    },
    async copyToClipboard(text) {
      console.log(navigator);
      console.log(navigator.clipboard);

      // await navigator.clipboard.writeText(text);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          alert('复制成功');
        } catch (err) {
          console.error('Failed to copy text: ', err);
        }
      } else {
        // Fallback for browsers that do not support navigator.clipboard
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand('copy');
          alert('复制成功');
        } catch (err) {
          console.error('Failed to copy text: ', err);
        }
        document.body.removeChild(textArea);
      }
    },

    confirmDelete(layer) {
      this.layerToDelete = layer;
      this.showDeleteDialog = true;
    },
    deleteLayer() {
      if (this.layerToDelete) {
        fetch('api/delete/wmts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            service: 'wmts',
            id: this.layerToDelete.id,
          }),
        });
        this.layers = this.layers.filter((layer) => layer.id !== this.layerToDelete.id);
        this.layerToDelete = null;
        this.showDeleteDialog = false;
      }
    },
  },
  async created() {
    const host = window.location.origin;
    let response = await fetch(`${host}/api/list/wmts`).then((res) => res.json());
    this.layers = response.map((layer, index) => ({
      id: layer.$.id,
      name: layer.$.name,
      thumb: `${host}/services/map/${layer.$.id}/wmts?REQUEST=GetTile&TILEMATRIX=0&TILECOL=0&TILEROW=0`,
      viewer: {
        openlayers: `${host}/viewer/wmts/openlayers.html?url=/services/map/${layer.$.id}/wmts?REQUEST=GetTile&TILEMATRIX={z}&TILECOL={x}&TILEROW={y}`,
        mapbox: `${host}/viewer/wmts/mapbox.html?url=/services/map/${layer.$.id}/tms/{z}/{x}/{y}`,
        maplibre: `${host}/viewer/wmts/maplibre.html?url=/services/map/${layer.$.id}/tms/{z}/{x}/{y}`,
      },
      url: {
        XYZ: `${host}/services/map/${layer.$.id}/tms/{z}/{x}/{y}`,
        GetTile: `${host}/services/map/${layer.$.id}/wmts?REQUEST=GetTile&TILEMATRIX={TILEMATRIX}&TILECOL={TILECOL}&TILEROW={TILEROW}`,
        GetCapabilities: `${host}/services/map/${layer.$.id}/wmts?REQUEST=GetCapabilities&SERVICE=WMTS`,
      },
    }));
    console.log('Layers:', this.layers);
  },
};
</script>

<style scoped>
ul {
  list-style-type: none;
  padding: 0;
  width: 100%;
}
li {
  border: 1px solid #ddd;
  padding: 8px;
  margin-bottom: 8px;
  width: 100%;
  box-sizing: border-box;
}
.layer-header,
.layer-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.layer-header {
  font-weight: bold;
  border-bottom: 2px solid #ddd;
  padding: 8px;
}
.layer-checkbox,
.header-checkbox {
  flex: 0 0 40px;
}
.layer-info,
.header-info {
  flex: 1;
}
.layer-links,
.header-links {
  flex: 1;
  text-align: center;
}
.layer-image {
  flex: 1;
  width: 100px; /* 根据需要调整图片大小 */
  height: 100px;
  background: #f0f0f0; /* 默认背景颜色 */
  display: flex;
  align-items: center;
  justify-content: center;
  color: #aaa;
  font-size: 12px;
  text-align: center;
}
.layer-image img {
  width: 100%;
  height: auto;
}
button {
  margin: 5px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-container {
  background: white;
  padding: 20px;
  border-radius: 5px;
  width: 300px;
}
</style>
