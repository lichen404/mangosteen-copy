import { defineComponent, PropType, ref, watch } from "vue";
import { emojiGroups, groupNames, type EmojiGroup } from "./emojiList";
import s from "./EmojiSelect.module.scss";

export const EmojiSelect = defineComponent({
  props: {
    modelValue: String,
    kind: String as PropType<Tag["kind"]>,
    invalid: Boolean,
  },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const group = ref<EmojiGroup>("常用");
    // The existing tag arrives asynchronously. Keep the active category when
    // a symbol appears in both that category and the common shortcuts.
    watch(() => [props.kind, props.modelValue], () => {
      const sign = props.modelValue;
      const contains = (key: EmojiGroup) => emojiGroups[key].some(([emoji]) => emoji === sign);
      const initial = props.kind === "income" ? "收入" : "常用";
      if (!sign || contains(initial) && !contains(group.value)) {
        group.value = initial;
      } else if (!contains(group.value)) {
        group.value = groupNames.find(contains) ?? initial;
      }
    }, { immediate: true });

    return () => (
      <div class={[s.picker, props.invalid && s.error]}>
        <div class={s.categories} role="group" aria-label="符号分类">
          {groupNames.map(name => (
            <button key={name} type="button" aria-pressed={group.value === name}
              onClick={() => { group.value = name; }}>
              {name}
            </button>
          ))}
        </div>
        <div class={s.symbols} role="group" aria-label={group.value + "符号"}>
          {emojiGroups[group.value].map(([emoji, label]) => (
            <button key={emoji} type="button" aria-pressed={props.modelValue === emoji}
              onClick={() => emit("update:modelValue", emoji)}>
              <span aria-hidden="true">{emoji}</span>
              {label}
            </button>
          ))}
        </div>
      </div>
    );
  },
});
