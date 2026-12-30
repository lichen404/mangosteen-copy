import { useMeStore } from "./stores/useMeStore";
import { routes } from "./config/routes";
import { createApp } from "vue";
import { App } from "./App";
import { createRouter } from "vue-router";
import { history } from "./shared/history";
import "@svgstore";
import { createPinia } from "pinia";
import { http } from "./shared/Http";

const router = createRouter({ history, routes });
const app = createApp(App);
app.use(createPinia());
const meStore = useMeStore();

http.instance.interceptors.response.use(undefined, (error) => {
  const jwt = localStorage.getItem("jwt");
  if (error.response?.status === 401 && jwt &&
      error.config?.headers?.Authorization === `Bearer ${jwt}`) {
    meStore.clearSession();
    router.replace("/sign_in");
  }
  return Promise.reject(error);
});

window.addEventListener("storage", (event) => {
  if (event.key === "jwt" || event.key === null) window.location.reload();
});

meStore.refreshMe();
router.beforeEach(async (to) => {
  if (["/", "/items", "/sign_in"].includes(to.path) || to.path.startsWith("/welcome")) {
    return true;
  }
  await meStore.ready();
  return meStore.me ? true : { path: "/sign_in", query: { return_to: to.fullPath } };
});

app.use(router);
app.mount("#app");
