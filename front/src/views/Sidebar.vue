<template>
  <aside>
    <div class="card" @click.prevent="navigate('Home')">主页</div>
    <div class="card" @click.prevent="navigate('Status')">服务器状态</div>
    <div class="card" @click.prevent="navigate('Layers')">服务管理</div>
    <div class="card" @click.prevent="navigate('FileUpload')">上传</div>
    <div class="card" @click.prevent="navigate('AddService')">发布服务</div>
  </aside>
</template>

<script>
export default {
  name: 'Sidebar',
  methods: {
    navigate(view) {
      this.$emit('navigate', view);
    },
  },
};
</script>

<style scoped>
aside {
  min-width: 100px;
  width: 100px;
  height: 100vh;
  background-color: #f4f4f4;
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box; /* 确保 padding 不会影响宽度和高度 */
  overflow: hidden; /* 防止滚动 */
}
.card {
  width: 100%;
  padding: 10px;
  margin: 1px 0;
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
</style>
