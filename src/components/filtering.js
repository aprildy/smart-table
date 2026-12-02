export function initFiltering(elements) {
    const updateIndexes = (elements, indexes) => Object.keys(indexes)
        .forEach((elementName) => {
            elements[elementName].append(
                ...Object.values(indexes[elementName])
                    .map(name => {
                        const option = document.createElement('option');
                        option.value = name;
                        option.textContent = name;
                        return option;
                    })
            );
        });

    const applyFiltering = (query, state, action) => {
        if (action && action.name === 'clear') {
            const input = action.parentElement.querySelector('input');
            const field = action.dataset.field;
            if (input) input.value = '';
            state[field] = '';
        }

        const filter = {};
        Object.values(elements).forEach(element => {
            if (element && ['INPUT', 'SELECT'].includes(element.tagName) && element.value) {
                filter[`filter[${element.name}]`] = element.value;
            }
        });

        return Object.keys(filter).length ? Object.assign({}, query, filter) : query;
    };

    return {updateIndexes, applyFiltering};
}
