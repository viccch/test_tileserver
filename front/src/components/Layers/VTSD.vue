<!-- src/components/LayerList.vue -->
<template>
  <div>
    <h2>VTS(Data)服务列表</h2>
    <input type="text" v-model="filterText" placeholder="输入关键字进行过滤" />
    <div class="layer-header">
      <div class="header-checkbox">
        <input type="checkbox" @change="toggleSelectAll" />
      </div>
      <div class="header-info">序号</div>
      <div class="header-info">样式ID</div>
      <div class="header-info">数据类型</div>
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
          <div class="layer-info">{{ layer.format }}</div>
          <div class="layer-links"><a :href="layer.viewer" target="_blank">viewer</a><br /></div>
          <div class="layer-links">
            <a :href="layer.url.tilejson" @click.prevent="copyToClipboard(layer.url.tilejson)">tilejson</a><br />
            <a :href="layer.url.xyz" @click.prevent="copyToClipboard(layer.url.xyz)">XYZ</a><br />
          </div>
          <div class="layer-info">删除</div>
        </div>
      </li>
    </ul>
    <div>
      <button @click="prevPage" :disabled="currentPage === 1">上一页</button>
      <button @click="nextPage" :disabled="currentPage === totalPages">下一页</button>
      <span>第 {{ currentPage }} 页，共 {{ totalPages }} 页</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'VTSD',
  data() {
    return {
      styles: [],
      data: [],
      filterText: '',
      currentPage: 1,
      pageSize: 15,
      selectedLayers: [],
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
      return this.data.filter((layer) => layer.id.includes(this.filterText) || layer.name.includes(this.filterText));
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
  },
  async created() {
    const host = window.location.origin;
    let response = await fetch(`${host}/api/list/vts`).then((res) => res.json());
    console.log(response);
    this.styles = response.styles.map((id, index) => ({
      id: id,
      name: id,
      viewer: { vector: `${host}/services/vts/styles/${id}/`, raster: `${host}/services/vts/styles/${id}/?raster#0/0/0` },
      url: {
        style: `${host}/services/vts/styles/${id}/style.json`,
        raster512px: `${host}/services/vts/styles/${id}/512/{z}/{x}/{y}.png`,
        raster256px: `${host}/services/vts/styles/${id}/256/{z}/{x}/{y}.png`,
      },
    }));

    this.data = await Promise.all(
      response.data.map(async (id, index) => {
        let tilejson = await (await fetch(`${host}/services/vts/data/${id}.json`)).json();
        let type = tilejson['format'];
        return {
          id: id,
          name: id,
          format: type,
          viewer: `${host}/services/vts/data/${id}/`,
          url: {
            tilejson: `${host}/services/vts/data/${id}.json`,
            xyz: `${host}/services/vts/data/${id}/{z}/{x}/{y}.${type}`,
          },
        };
      }),
    );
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
</style>
