import process from 'node:process';
import {defineConfig} from 'rolldown';
import alias from '@rollup/plugin-alias';
import nodePolyfills from 'rollup-plugin-polyfill-node';
import replace from '@rollup/plugin-replace';

const {MINIFY, SLIM} = process.env;

const emptyPath = (a) => new URL(`./lib/${a}`, import.meta.url).pathname;

const bareNodeBuiltins = [
    'events',
    'module',
    'path',
    'process',
]
    .map((name) => ({
        find: `node:${name}`,
        replacement: name,
    }))
    .concat({
        find: 'node:util',
        replacement: emptyPath('util.js'),
    });

const emptyEntries = [
    'esprima',
    'espree',
    'acorn',
    'hermes-parser',
    'tenko',
    'ignore',
    'acorn-private-class-elements',
    'acorn-class-fields',
    'acorn-static-class-features',
    'acorn-typescript',
    'acorn-stage-3',
].reduce((alias, name) => {
    alias[name] = emptyPath('empty.js');
    return alias;
}, {});

const slimEntries = SLIM ? {
    debug: emptyPath('debug.js'),
    obug: emptyPath('debug.js'),
} : {};

export default defineConfig({
    input: 'lib/putout.js',
    platform: 'browser',
    output: {
        file: 'bundle/putout.js',
        format: 'es',
        minify: Boolean(MINIFY),
    },
    resolve: {
        alias: {
            './loader.mjs': emptyPath('loader.js'),
            ...emptyEntries,
            ...slimEntries,
        },
    },
    checks: {
        circularDependency: false,
    },
    plugins: [
        alias({
            entries: bareNodeBuiltins,
        }),
        nodePolyfills(),
        replace({
            preventAssignment: true,
            values: {
                'var regexpTree$1 = regexpTree.default': 'var regexpTree$1 = regexpTreeParser',
                'var wraptile$1 = wraptile.default': 'var wraptile$1 = wraptile',
                'var fullstore$2 = fullstore$1.default': 'var fullstore$2 = fullstore$1',
                'process.env.BABEL_TYPES_8_BREAKING': true,
                'Buffer.isBuffer': 'Array.isArray',
                'process.platform': '"unix"',
                'process.env.BABEL_TYPES_8_BREAKING = true': '',
                'process.env': '{}',
                'export {load} from "./loader.mjs"': '',
                [`const {isBuiltin} = require('node:module')`]: `import builtinModules from 'builtin-modules';const isBuiltin = (a) => builtinModules.includes(a)`,
            },
        }),
    ],
});
