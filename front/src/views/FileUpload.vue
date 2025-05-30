<!-- src/components/FileUpload.vue -->
<template>
  <div class="upload-section">
    <h2>上传文件</h2>
    <input type="file" @change="handleFileUpload" />
    <!-- <button @click="showPathSelector">选择</button> -->
    <FT @path-selected="handlePathConfirm" />
    <button @click="uploadFile">上传</button>
  </div>
</template>

<script>
import FT from '../components/FT.vue';
export default {
  name: 'FileUpload',
  components: {
    FT,
  },
  data() {
    return {
      selectedFile: null,
      storagePath: '',
      isPathSelectorVisible: false,
    };
  },
  methods: {
    handleFileUpload(event) {
      this.selectedFile = event.target.files[0];
    },
    handlePathConfirm(path) {
      console.log('handle path  confirm', path);
      this.storagePath = path;
      console.log(this.storagePath);
      this.isPathSelectorVisible = false;
    },
    async uploadFile() {
      if (!this.selectedFile) {
        alert('请选择一个文件');
        return;
      }

      const formData = new FormData();
      formData.append('file', this.selectedFile);
      console.log('+++++++++++++++++++++');
      console.log(this.storagePath);
      formData.append('path', this.storagePath);

      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          alert('文件上传成功');
        } else {
          alert('文件上传失败');
        }
      } catch (error) {
        console.error('文件上传失败:', error);
        alert('文件上传失败');
      }
    },
  },
};
</script>

<style scoped>
.upload-section {
  margin-top: 20px;
  margin-left: 20px;
}
</style>
