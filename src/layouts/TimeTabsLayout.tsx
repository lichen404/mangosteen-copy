import { ledgerTime, calendarDate, dateFormat } from "../shared/ledgerDate";
import { PropType, defineComponent, reactive, ref } from "vue";
import { Form, FormItem } from "../shared/Form";
import { OverlayIcon } from "../shared/Overlay";
import { MainLayout } from "./MainLayout";
import s from "./TimeTabsLayout.module.scss";
import { Tab, Tabs } from "../shared/Tabs";
import { Toast, Overlay } from "vant";

const component = defineComponent({
  props: {
    startDate: {
      type: String,
      required: false,
    },
    endDate: {
      type: String,
      required: false,
    },
  },
});

export const TimeTabsLayout = defineComponent({
  props: {
    component: {
      type: Object as PropType<typeof component>,
      required: true,
    },
    rerenderOnSwitchTab: {
      type: Boolean,
      default: false,
    },
    hideThisYear: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, context) {
    const refSelected = ref("本月");
    const today = calendarDate(ledgerTime().format(dateFormat));
    const month = today.startOf("month");
    const year = today.startOf("year");
    const timeList = [
      [month, month.add(1, "month")],
      [month.subtract(1, "month"), month],
      [year, year.add(1, "year")],
    ].map(pair => pair.map(date => date.format(dateFormat)));
    const customTime = reactive<string[]>([]);
    const refOverlayVisible = ref(false);
    const tempTime = reactive<string[]>([]);

    const onSubmitCustomTime = (e: Event) => {
      e.preventDefault();
      const [start, end] = tempTime;
      if (!start || !end || start > end) {
        Toast.fail("请选择有效的起止日期");
        return;
      }
      const next = calendarDate(end).add(1, "day");
      if (next.diff(calendarDate(start), "day") > 366) {
        Toast.fail("时间范围不能超过366天");
        return;
      }
      customTime.splice(0, 2, start, next.format(dateFormat));
      refOverlayVisible.value = false;
    };

    return () => (
      <MainLayout>
        {{
          title: () => "山竹记账",
          icon: () => <OverlayIcon />,
          default: () => (
            <>
              {props.hideThisYear ? (
                <Tabs
                  v-model:selected={refSelected.value}
                  classPrefix="customTabs"
                  onUpdate:selected={(value) => {
                    if (value === "自定义时间") {
                      refOverlayVisible.value = true;
                    }
                  }}
                  rerenderOnSelect={props.rerenderOnSwitchTab}
                >
                  <Tab title="本月" value="本月">
                    <props.component
                      startDate={timeList[0][0]}
                      endDate={timeList[0][1]}
                    />
                  </Tab>
                  <Tab title="上月" value="上月">
                    <props.component
                      startDate={timeList[1][0]}
                      endDate={timeList[1][1]}
                    />
                  </Tab>

                  <Tab title="自定义时间" value="自定义时间">
                    <props.component
                      startDate={customTime[0]}
                      endDate={customTime[1]}
                    />
                  </Tab>
                </Tabs>
              ) : (
                <Tabs
                  v-model:selected={refSelected.value}
                  classPrefix="customTabs"
                  onUpdate:selected={(value) => {
                    if (value === "自定义时间") {
                      refOverlayVisible.value = true;
                    }
                  }}
                  rerenderOnSelect={props.rerenderOnSwitchTab}
                >
                  <Tab title="本月" value="本月">
                    <props.component
                      startDate={timeList[0][0]}
                      endDate={timeList[0][1]}
                    />
                  </Tab>
                  <Tab title="上月" value="上月">
                    <props.component
                      startDate={timeList[1][0]}
                      endDate={timeList[1][1]}
                    />
                  </Tab>
                  <Tab title="今年" value="今年">
                    <props.component
                      startDate={timeList[2][0]}
                      endDate={timeList[2][1]}
                    />
                  </Tab>
                  <Tab title="自定义时间" value="自定义时间">
                    <props.component
                      startDate={customTime[0]}
                      endDate={customTime[1]}
                    />
                  </Tab>
                </Tabs>
              )}
              <Overlay show={refOverlayVisible.value} class={s.overlay}>
                <div class={s.overlay_inner}>
                  <header>请选择时间</header>
                  <main>
                    <Form onSubmit={onSubmitCustomTime}>
                      <FormItem
                        label="开始时间"
                        v-model={tempTime[0]}
                        type="date"
                      />
                      <FormItem
                        label="结束时间"
                        v-model={tempTime[1]}
                        type="date"
                      />
                      <FormItem>
                        <div class={s.actions}>
                          <button
                            type="button"
                            onClick={() => {
                              refOverlayVisible.value = false;
                            }}
                          >
                            取消
                          </button>
                          <button type="submit">确认</button>
                        </div>
                      </FormItem>
                    </Form>
                  </main>
                </div>
              </Overlay>
            </>
          ),
        }}
      </MainLayout>
    );
  },
});
