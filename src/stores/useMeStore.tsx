import { defineStore } from "pinia";
import { ref } from "vue";
import { http } from "../shared/Http";

export const useMeStore = defineStore("meStore", () => {
  const me = ref<User>();
  let generation = 0;
  let pending: Promise<void> = Promise.resolve();

  const clearSession = () => {
    generation++;
    localStorage.removeItem("jwt");
    me.value = undefined;
    pending = Promise.resolve();
  };

  const refreshMe = () => {
    const current = ++generation;
    me.value = undefined;
    if (!localStorage.getItem("jwt") && import.meta.env.MODE !== "mock") {
      return (pending = Promise.resolve());
    }
    pending = http.get<Resource<User>>("/me", {}, { _mock: "me" }).then(
      ({ data }) => {
        if (current === generation) me.value = data.resource;
      },
      () => {
        if (current === generation) me.value = undefined;
      }
    );
    return pending;
  };
  const ready = () => pending;
  return { me, ready, refreshMe, clearSession };
});
