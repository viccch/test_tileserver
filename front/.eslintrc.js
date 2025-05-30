module.exports = {
    root: true,
    env: {
        node: true,
    },
    parser: "vue-eslint-parser",
    parserOptions: {
        parser: "babel-eslint",
        sourceType: "module",
    },
    extends: [
        "plugin:vue/essential",
        "eslint:recommended",
    ],
    rules: {
        // 你的自定义规则
        'vue/multi-word-component-names': 'off',
        "no-unused-vars": "off",
    },
};