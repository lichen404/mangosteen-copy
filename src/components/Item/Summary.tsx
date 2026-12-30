import { defineComponent, PropType } from "vue";
import { Button } from "../../shared/Button";
import { FloatButton } from "../../shared/FloatButton";
import s from "./Summary.module.scss";
import { Money } from "../../shared/Money";
import { Datetime } from "../../shared/DateTime";
import { Center } from "../../shared/Center";
import { Icon } from "../../shared/Icon";
import { RouterLink } from "vue-router";
import { useItemStore } from "../../stores/useItemStore";

export const Summary = defineComponent({
  props: {
    startDate: {
      type: String as PropType<string>,
    },
    endDate: {
      type: String as PropType<string>,
    },
  },
  setup: (props, context) => {
    const { state: itemStore, fetchNextPage } = useItemStore(props);
    return () =>
      !props.startDate || !props.endDate ? (
        <div>请先选择时间范围</div>
      ) : (
        <div class={s.wrapper}>
          {itemStore.items && itemStore.items.length ? (
            <>
              <ul class={s.total}>
                <li>
                  <span>收入</span>
                  <Money value={itemStore.balance.income} />
                </li>
                <li>
                  <span>支出</span>
                  <Money value={itemStore.balance.expenses} />
                </li>
                <li>
                  <span>净收入</span>
                  <Money value={itemStore.balance.balance} />
                </li>
              </ul>
              <ol class={s.list}>
                {itemStore.items.map((item) => (
                  <li>
                    <div class={s.sign}>
                      <span>
                        {item.tags && item.tags.length > 0
                          ? item.tags[0].sign
                          : "x"}
                      </span>
                    </div>
                    <div class={s.text}>
                      <div class={s.tagAndAmount}>
                        <span class={s.tag}>
                          {item.tags && item.tags.length > 0
                            ? item.tags![0].name
                            : "未分类"}
                        </span>
                        <span class={s.amount}>
                          {item.kind === "income" ? "+" : "-"} ￥
                          <Money value={item.amount} />
                        </span>
                      </div>
                      <div class={s.time}>
                        <Datetime value={item.happen_at} />
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
              <div class={s.more}>
                {itemStore.hasMore ? (
                  <Button
                    onClick={fetchNextPage}
                  >
                    加载更多
                  </Button>
                ) : (
                  <span>没有更多</span>
                )}
              </div>
            </>
          ) : (
            <>
              <Center class={s.pig_wrapper} direction="vertical">
                <Icon name="pig" class={s.pig} />
                <p>目前没有数据</p>
              </Center>
              <div class={s.button_wrapper}>
                <RouterLink to="/items/create">
                  <Button class={s.button}>开始记账</Button>
                </RouterLink>
              </div>
            </>
          )}
          <RouterLink to="/items/create">
            <FloatButton iconName="add" />
          </RouterLink>
        </div>
      );
  },
});
