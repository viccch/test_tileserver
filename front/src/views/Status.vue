<template>
  <div v-html="htmlContent"></div>
</template>

<script>
export default {
  name: 'Status',
  data() {
    return {
      htmlContent: '',
    };
  },
  async created() {
    const host = window.location.origin;
    try {
      const response = await fetch(`${host}/api/status`);
      if (response.ok) {
        this.htmlContent = await response.text();
      } else {
        console.error('Failed to fetch HTML content');
      }
    } catch (error) {
      console.error('Error fetching HTML content:', error);
    }
  },
};
</script>

<style scoped></style>
