import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

import { route as ziggyRoute } from 'ziggy-js';
import { Ziggy } from './ziggy';

// Make route function available globally
window.route = function (name, params, absolute) {
    if (typeof window !== 'undefined') {
        Ziggy.url = window.location.origin;
    }
    return ziggyRoute(name, params, absolute, Ziggy);
};
