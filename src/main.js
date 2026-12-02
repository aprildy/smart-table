import './fonts/ys-display/fonts.css';
import './style.css';

import {initData} from './data.js';
import {processFormData} from './lib/utils.js';

import {initTable} from './components/table.js';
import {initPagination} from './components/pagination.js';
import {initSorting} from './components/sorting.js';
import {initFiltering} from './components/filtering.js';
import {initSearching} from './components/searching.js';

const api = initData();
let previousCriteria = '';
let renderId = 0;

/**
 * Сбор и обработка полей из таблицы
 * @returns {Object}
 */
function collectState() {
    const state = processFormData(new FormData(sampleTable.container));

    const rowsPerPage = parseInt(state.rowsPerPage);
    const page = parseInt(state.page ?? 1);

    return {
        ...state,
        rowsPerPage,
        page
    };
}

/**
 * Перерисовка состояния таблицы при любых изменениях
 * @param {HTMLButtonElement?} action
 */
async function render(action) {
    const currentRenderId = ++renderId;
    const state = collectState();
    let query = applySearching({}, state);
    query = applyFiltering(query, state, action);
    const criteria = new URLSearchParams({...query, limit: state.rowsPerPage}).toString();
    if (criteria !== previousCriteria) {
        state.page = 1;
        previousCriteria = criteria;
    }
    query = applySorting(query, state, action);
    query = applyPagination(query, state, action);

    const {total, items} = await api.getRecords(query);
    if (currentRenderId !== renderId) return;

    updatePagination(total, query);
    sampleTable.render(items);
}

const sampleTable = initTable({
    tableTemplate: 'table',
    rowTemplate: 'row',
    before: ['search', 'header', 'filter'],
    after: ['pagination']
}, render);

const applySearching = initSearching('search');

const {applyFiltering, updateIndexes} = initFiltering(sampleTable.filter.elements);

const applySorting = initSorting([
    sampleTable.header.elements.sortByDate,
    sampleTable.header.elements.sortByTotal
]);

const {applyPagination, updatePagination} = initPagination(
    sampleTable.pagination.elements,
    (pageElement, page, isCurrent) => {
        const input = pageElement.querySelector('input');
        const label = pageElement.querySelector('span');
        input.value = page;
        input.checked = isCurrent;
        label.textContent = page;
        return pageElement;
    }
);

async function init() {
    const indexes = await api.getIndexes();
    updateIndexes(sampleTable.filter.elements, {
        searchBySeller: indexes.sellers
    });
}

const appRoot = document.querySelector('#app');
appRoot.appendChild(sampleTable.container);
init().then(render);
