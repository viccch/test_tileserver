<!-- src/App.vue -->
<template>
  <div id="app">
    <!-- <Header /> -->
    <div class="container">
      <Sidebar @navigate="currentView = $event" />
      <main class="content">
        <component :is="currentView"></component>
      </main>
    </div>
  </div>
</template>

<script>
// import Header from './components/Header.vue';
import Sidebar from './views/Sidebar.vue';
import Home from './views/Home.vue';
import Layers from './views/Layers.vue';
import Status from './views/Status.vue';
import FileUpload from './views/FileUpload.vue';
import AddService from './views/AddService.vue';

export default {
  name: 'App',
  data() {
    return {
      currentView: 'Layers',
    };
  },
  components: {
    // Header,
    Sidebar,
    Home,
    Layers,
    Status,
    FileUpload,
    AddService,
  },
};
</script>

<style>
html,
body,
#app {
  height: 100%;
  margin: 0;
  padding: 0;
}

#app {
  display: flex;
  flex-direction: column;
}

.container {
  display: flex;
  flex: 1;
  height: 100%;
}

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
  margin: 10px 0;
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
  padding: 2px;
  overflow: auto; /* 允许内容区域滚动 */
}
</style>
