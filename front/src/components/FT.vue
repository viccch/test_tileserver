<template>
  <div>
    <!-- <h1>Select Path</h1> -->
    <input type="text" v-model="selectedPath" />
    <button @click.prevent.stop="selectPath">📂</button>
    <div v-if="showIframe" class="iframe-container">
      <iframe :src="iframeSrc" frameborder="0"></iframe>
    </div>
  </div>
</template>

<script>
export default {
  name: 'select path',
  data() {
    return {
      selectedPath: '',
      showIframe: false,
      iframeSrc: '',
    };
  },
  methods: {
    selectPath() {
      this.iframeSrc = '/lib/jQueryFileTree/index.html';
      this.showIframe = true;
    },
    handleMessage(event) {
      this.selectedPath = decodeURIComponent(event.data);
      console.log(this.selectedPath);
      this.showIframe = false; // 关闭 iframe
      this.sendPath(); // 发送当前路径
    },
    handleKeydown(event) {
      if (event.key === 'Escape' || event.key === 'Esc') {
        this.showIframe = false; // 关闭 iframe
        this.sendPath(); // 发送当前路径
      }
    },
    sendPath() {
      this.$emit('path-selected', this.selectedPath);
      console.log('send path', this.selectedPath);
    },
  },
  mounted() {
    window.addEventListener('message', this.handleMessage);
    window.addEventListener('keydown', this.handleKeydown);
  },
  beforeUnmount() {
    this.sendPath(); // 发送当前路径
    window.removeEventListener('message', this.handleMessage);
    window.removeEventListener('keydown', this.handleKeydown);
  },
};
</script>

<style scoped>
.iframe-container {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 600px;
  height: 400px;
  background: white;
  border: 1px solid #ccc;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}
iframe {
  width: 100%;
  height: 100%;
}
</style>
