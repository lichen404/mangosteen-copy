import { defineComponent, PropType, reactive, ref, watch } from "vue";
import { MainLayout } from "../../layouts/MainLayout";
import { Tabs, Tab } from "../../shared/Tabs";
import { InputPad } from "./InputPad";
import s from "./ItemCreate.module.scss";
import { Tags } from "./Tags";
import { useTags } from "../../shared/useTags";
import { isAxiosError } from "axios";
import { Dialog } from "vant";
import { http } from "../../shared/Http";
import { useRouter } from "vue-router";
import { BackIcon } from "../../shared/BackIcon";
import { hasError, validate } from "../../shared/validate";

export const ItemCreate = defineComponent({
  props: {
    name: {
      type: String as PropType<string>,
    },
  },
  setup: (props, context) => {
    const formData = reactive<Partial<Item>>({
      kind: "expenses",
      tag_ids: [],
      amount: 0,
      happen_at: new Date().toISOString(),
    });
    const errors = reactive<FormErrors<typeof formData>>({
      kind: [],
      tag_ids: [],
      amount: [],
      happen_at: [],
    });
    const router = useRouter();
    const groups = { expenses: useTags("expenses"), income: useTags("income") };
    const selected = ref<number | string>();
    let submitting = false;
    watch(() => formData.kind, () => { selected.value = undefined; });
    const onSubmit = async () => {
      if (submitting) return;
      Object.assign(errors, {
        kind: [],
        tag_ids: [],
        amount: [],
        happen_at: [],
      });
      Object.assign(
        errors,
        validate(formData, [
          {
            key: "kind",
            type: "required",
            message: "类型必填",
          },
          {
            key: "amount",
            type: "required",
            message: "金额必填",
          },
          {
            key: "happen_at",
            type: "required",
            message: "时间必填",
          },
          {
            key: "amount",
            type: "notEqual",
            value: 0,
            message: "金额不能等于0",
          },
        ])
      );
      if (hasError(errors)) {
        Dialog.alert({
          title: "出错",
          message: Object.values(errors)
            .filter((i) => i.length)
            .join("\n"),
        });
        return;
      }
      const item = { ...formData };
      if (!item.kind) return;
      submitting = true;
      try {
        const choice = selected.value;
        const tagId = typeof choice === "string"
          ? await groups[item.kind].savePreset(choice)
          : choice;
        if (formData.kind === item.kind && selected.value === choice) {
          selected.value = tagId;
        }
        await http.post<Resource<Item>>("/items", {
          ...item, tag_ids: tagId === undefined ? [] : [tagId],
        }, {
          _mock: "itemCreate", _autoLoading: true,
        });
        await router.push("/items");
      } catch (error) {
        const data = isAxiosError(error) ? error.response?.data : undefined;
        Dialog.alert({ title: "记账失败", message: data?.error || "请检查金额、标签和时间后重试" });
      } finally {
        submitting = false;
      }
    };
    return () => (
      <MainLayout class={s.layout}>
        {{
          title: () => "记一笔",
          icon: () => <BackIcon />,
          default: () => (
            <>
              <div class={s.wrapper}>
                <Tabs v-model:selected={formData.kind} class={s.tabs}>
                  <Tab title="支出" value="expenses" class={s.tags_wrapper}>
                    <Tags
                      group={groups.expenses}
                      v-model:selected={selected.value}
                    />
                  </Tab>
                  <Tab title="收入" value="income" class={s.tags_wrapper}>
                    <Tags
                      group={groups.income}
                      v-model:selected={selected.value}
                    />
                  </Tab>
                </Tabs>
                <div class={s.inputPad_wrapper}>
                  <InputPad
                    v-model:amount={formData.amount}
                    v-model:happenAt={formData.happen_at}
                    onSubmit={onSubmit}
                  />
                </div>
              </div>
            </>
          ),
        }}
      </MainLayout>
    );
  },
});
