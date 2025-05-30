<template>
  <!-- 添加地形图层表单 -->
  <form @submit.prevent="addLayer" class="form-container">
    <h3>添加地形图层</h3>
    <div class="form-group">
      <label for="LayerName">数据名称:</label>
      <input type="text" id="LayerName" v-model="newLayerName" autocomplete="off" />
    </div>
    <div class="form-group">
      <label for="LayerId">数据ID:</label>
      <input type="text" id="LayerId" v-model="newLayerId" autocomplete="off" />
    </div>
    <div class="form-group">
      <label for="LayerPath">数据路径:</label>
      <FT @path-selected="handlePathConfirm" />
    </div>
    <div class="form-actions">
      <button type="submit">确定</button>
      <button type="button" @click="cancelAddLayer">取消</button>
    </div>
  </form>
</template>

<script>
import FT from '../FT.vue';

export default {
  name: 'AddService',
  components: {
    FT,
  },
  data() {
    return {
      isPathSelectorVisible: false,
      newLayerName: '',
      newLayerId: '',
      newLayerPath: '',
    };
  },
  methods: {
    handlePathConfirm(path) {
      console.log('handle path  confirm', path);
      this.newLayerPath = path;
      console.log(this.newLayerPath);
      this.isPathSelectorVisible = false;
    },
    async addLayer() {
      if (this.newLayerId && this.newLayerPath) {
        try {
          const response = await fetch('/api/add/terrain', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              type: 'raster',
              id: this.newLayerId,
              path: this.newLayerPath,
              name: this.newLayerName,
              url: this.newLayerPath,
            }),
          });

          if (response.status >= 400) {
            throw new Error('添加失败');
          }
          // const result = await response.json();
          alert('添加成功');
        } catch (error) {
          console.error('添加失败:', error);
          alert('添加失败');
        }

        this.resetForm();
      } else {
        alert('请填写所有字段');
      }
    },
    cancelAddLayer() {
      this.resetForm();
    },
    resetForm() {
      this.newLayerName = '';
      this.newLayerId = '';
      this.newLayerPath = '';
    },
  },
};
</script>

<style scoped>
.form-container {
  display: flex;
  flex-direction: column;
}

.form-group {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.form-group label {
  width: 100px;
  margin-right: 10px;
}

.form-group input {
  flex: 1;
  max-width: 300px;
}
</style>
