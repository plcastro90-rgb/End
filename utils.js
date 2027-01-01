// assets/js/utils.js
const Utils = {
    formatNumber(num) {
        return Math.round(num);
    },

    storage: {
        get(key) {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        },
        set(key, value) {
            localStorage.setItem(key, JSON.stringify(value));
        }
    },

    generateId() {
        return '_' + Math.random().toString(36).substr(2, 9);
    }
};
