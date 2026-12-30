import { defineComponent, onUnmounted, PropType, ref } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { Button } from "../../shared/Button";
import { Icon } from "../../shared/Icon";
import type { useTags } from "../../shared/useTags";
import s from "./Tags.module.scss";
export const Tags = defineComponent({
  props: {
    group: {
      type: Object as PropType<ReturnType<typeof useTags>>,
      required: true,
    },
    selected: [Number, String],
  },
  emits: ["update:selected"],
  setup: (props, context) => {
    const { kind, fetchTags } = props.group;
    const timer = ref<number>();
    onUnmounted(() => clearTimeout(timer.value));
    const currentTag = ref<HTMLDivElement>();
    const router = useRouter();

    const onLongPress = (tagId: Tag["id"]) => {
      router.push(
        `/tags/${tagId}/edit?kind=${kind}`
      );
    };
    const onTouchStart = (e: TouchEvent, tag: Tag) => {
      currentTag.value = e.currentTarget as HTMLDivElement;
      timer.value = setTimeout(() => {
        onLongPress(tag.id);
      }, 500);
    };
    const onTouchEnd = (e: TouchEvent) => {
      clearTimeout(timer.value);
    };
    const onTouchMove = (e: TouchEvent) => {
      const pointedElement = document.elementFromPoint(
        e.touches[0].clientX,
        e.touches[0].clientY
      );
      if (
        currentTag.value !== pointedElement &&
        currentTag.value?.contains(pointedElement) === false
      ) {
        clearTimeout(timer.value);
      }
    };
    const onSelect = (key: number | string) => {
      context.emit("update:selected", props.selected === key ? undefined : key);
    };
    return () => (
      <>
        <div class={s.tags_wrapper} onTouchmove={onTouchMove}>
          <RouterLink to={`/tags/create?kind=${kind}`} class={s.tag}>
            <div class={s.sign}>
              <Icon name="add" class={s.createTag} />
            </div>
            <div class={s.name}>新增</div>
          </RouterLink>
          {props.group.tags.map((tag) => (
            <div
              class={[s.tag, props.selected === tag.id ? s.selected : ""]}
              key={tag.id}
              onClick={() => onSelect(tag.id)}
              onTouchstart={(e) => onTouchStart(e, tag)}
              onTouchend={onTouchEnd}
              onTouchcancel={onTouchEnd}
            >
              <div class={s.sign}>{tag.sign}</div>
              <div class={s.name}>{tag.name}</div>
            </div>
          ))}
        </div>
        {(props.group.failed || props.group.loading) && (
          <div class={s.more}>
            <Button disabled={props.group.loading} onClick={fetchTags}>
              {props.group.loading ? "加载中…" : "重新加载"}
            </Button>
          </div>
        )}
        {props.group.presets.length > 0 && (
          <section class={s.presets}>
            <header><strong>常用标签</strong><span>记账后自动加入我的标签</span></header>
            <div class={s.tags_wrapper}>
              {props.group.presets.map(preset => (
                <button
                  type="button"
                  key={preset.name}
                  disabled={props.group.loading || props.group.failed}
                  aria-pressed={props.selected === preset.name}
                  class={[s.tag, props.selected === preset.name ? s.selected : ""]}
                  onClick={() => onSelect(preset.name)}
                >
                  <span class={s.sign}>{preset.sign}</span>
                  <span class={s.name}>{preset.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </>
    );
  },
});
