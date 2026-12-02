import {getPages} from '../lib/utils.js';

export const initPagination = ({pages, fromRow, toRow, totalRows}, createPage) => {
    const pageTemplate = pages.firstElementChild.cloneNode(true);
    pages.firstElementChild.remove();

    // количество страниц при последней отрисовке, нужно для действия last
    let pageCount = 0;

    const applyPagination = (query, state, action) => {
        const limit = state.rowsPerPage;
        let page = state.page;

        switch (action?.name) {
            case 'prev':
                page = Math.max(1, page - 1);
                break;
            case 'next':
                page = Math.max(1, Math.min(pageCount, page + 1));
                break;
            case 'first':
                page = 1;
                break;
            case 'last':
                page = Math.max(1, pageCount);
                break;
        }

        return {...query, limit, page};
    };

    const updatePagination = (total, {page, limit}) => {
        pageCount = Math.ceil(total / limit);

        const visiblePages = getPages(page, pageCount, 5);
        pages.replaceChildren(...visiblePages.map(pageNumber => {
            const pageElement = pageTemplate.cloneNode(true);
            return createPage(pageElement, pageNumber, pageNumber === page);
        }));

        fromRow.textContent = total ? (page - 1) * limit + 1 : 0;
        toRow.textContent = Math.min(page * limit, total);
        totalRows.textContent = total;
    }

    return {
        updatePagination,
        applyPagination
    };
}
