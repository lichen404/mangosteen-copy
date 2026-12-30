import {
  computed,
  defineComponent,
  PropType,
  ref,
  watch,
} from "vue";
import { FormItem } from "../../shared/Form";
import s from "./Charts.module.scss";
import { LineChart } from "./LineChart";
import { PieChart } from "./PieChart";
import { Bars } from "./Bars";
import { http } from "../../shared/Http";
import dayjs from "dayjs";

import { calendarDate, dateFormat } from "../../shared/ledgerDate";
import { Toast } from "vant";

type Data1Item = { happen_at: string; amount: number };
type Data1 = Data1Item[];
type Data2Item = { tag_id: number | null; tag: Pick<Tag, "name" | "sign">; amount: number };
type Data2 = Data2Item[];

export const Charts = defineComponent({
  props: {
    startDate: {
      type: String as PropType<string>,
      required: false,
    },
    endDate: {
      type: String as PropType<string>,
      required: false,
    },
  },
  setup: (props, context) => {
    const kind = ref("expenses");
    const data1 = ref<Data1>([]);
    const data2 = ref<Data2>([]);
    watch(() => [kind.value, props.startDate, props.endDate], async (_, __, onCleanup) => {
      data1.value = [];
      data2.value = [];
      if (!props.startDate || !props.endDate) return;
      let active = true;
      onCleanup(() => { active = false; });
      const range = {
        happened_after: props.startDate,
        happened_before: props.endDate,
        kind: kind.value,
      };
      try {
        const [days, tags] = await Promise.all([
          http.get<{ groups: Data1 }>("/items/summary",
            { ...range, group_by: "happen_at" }, { _mock: "itemSummary", _autoLoading: true }),
          http.get<{ groups: Data2 }>("/items/summary",
            { ...range, group_by: "tag_id" }, { _mock: "itemSummary" }),
        ]);
        if (!active) return;
        data1.value = days.data.groups;
        data2.value = tags.data.groups.map(row => ({ ...row, amount: Number(row.amount) }));
      } catch {
        if (active) Toast.fail("统计加载失败，请稍后重试");
      }
    }, { immediate: true });

    const betterData1 = computed<[string, number][]>(() => {
      if (!props.startDate || !props.endDate) return [];
      const amounts = new Map(data1.value.map(row => [
        row.happen_at.slice(0, 10), Number(row.amount),
      ]));
      const start = calendarDate(props.startDate);
      const length = calendarDate(props.endDate).diff(start, "day");
      return Array.from({ length }, (_, i) => {
        const date = start.add(i, "day").format(dateFormat);
        return [dayjs(date).toISOString(), amounts.get(date) ?? 0] as [string, number];
      });
    });
    const betterData2 = computed(() => data2.value.map(item => ({
      name: item.tag?.name || "未分类", value: item.amount,
    })));
    const betterData3 = computed(() => {
      const total = data2.value.reduce((sum, item) => sum + Math.round(item.amount * 100), 0);
      return data2.value.map(item => ({
        ...item,
        percent: total > 0 ? Math.round(Math.round(item.amount * 100) * 100 / total) : 0,
      }));
    });

    return () => (
      <div class={s.wrapper}>
        <FormItem
          label="类型"
          type="select"
          options={[
            { value: "expenses", label: "支出" },
            { value: "income", label: "收入" },
          ]}
          v-model={kind.value}
        />
        <LineChart data={betterData1.value} />
        <PieChart data={betterData2.value} />
        <Bars data={betterData3.value} />
      </div>
    );
  },
});
