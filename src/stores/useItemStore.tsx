import { reactive, watch } from "vue";
import { Toast } from "vant";
import { http } from "../shared/Http";
import { useMeStore } from "./useMeStore";

type Balance = { expenses: number; income: number; balance: number };

// Keep each list local to its mounted tab, never shared between sessions.
export const useItemStore = (range: { startDate?: string; endDate?: string }) => {
  const session = useMeStore();
  const state = reactive({
    items: [] as Item[],
    hasMore: false,
    page: 0,
    loading: false,
    balance: { expenses: 0, income: 0, balance: 0 },
  });
  let generation = 0;

  const fetchNextPage = async () => {
    const { startDate, endDate } = range;
    if (!session.me || !startDate || !endDate || state.loading) return;
    const current = generation;
    const page = state.page + 1;
    const dates = { happened_after: startDate, happened_before: endDate };
    state.loading = true;
    try {
      const [list, totals] = await Promise.all([
        http.get<Resources<Item>>("/items", { ...dates, page }, {
          _mock: "itemIndex", _autoLoading: true,
        }),
        page === 1 ? http.get<Balance>("/items/balance", dates, {
          _mock: "itemIndexBalance",
        }) : undefined,
      ]);
      if (current !== generation) return;
      const { resources, pager } = list.data;
      if (totals) state.balance = totals.data;
      state.items.push(...resources);
      state.page = Number(pager.page);
      state.hasMore = state.page * pager.per_page < pager.count;
    } catch {
      if (current === generation) Toast.fail("账单加载失败，请稍后重试");
    } finally {
      if (current === generation) state.loading = false;
    }
  };

  watch(() => [session.me?.id, range.startDate, range.endDate], () => {
    generation++;
    state.items = [];
    state.page = 0;
    state.hasMore = false;
    state.loading = false;
    state.balance = { expenses: 0, income: 0, balance: 0 };
    fetchNextPage();
  }, { immediate: true });

  return { state, fetchNextPage };
};
