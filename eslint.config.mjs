import globals from "globals";
import parser from "vue-eslint-parser";
import pluginVue from 'eslint-plugin-vue'

export default [
    ...pluginVue.configs['flat/recommended'],
    {
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node,
            },

            parser: parser,
            ecmaVersion: 5,
            sourceType: "commonjs",

            parserOptions: {
                parser: "@typescript-eslint/parser",
            },
        },

        rules: {
            "vue/html-indent": ["error", 4],
        },
    }
];