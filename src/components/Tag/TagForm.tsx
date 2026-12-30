import { computed, defineComponent, onMounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Button } from "../../shared/Button";
import { Form, FormItem } from "../../shared/Form";
import { http } from "../../shared/Http";
import { fetchAllTags, isTagConflict } from "../../shared/useTags";
import { Toast } from "vant";
import { hasError, Rules, validate } from "../../shared/validate";
import s from "./Tag.module.scss";
export const TagForm = defineComponent({
  props: {
    id: Number,
  },
  setup: (props, context) => {
    const route = useRoute();
    const formData = reactive<Pick<Tag, "name" | "sign" | "kind">>({
      name: "",
      sign: "",
      kind: route.query.kind === "income" ? "income" : "expenses",
    });
    const errors = reactive<{ [k in keyof typeof formData]?: string[] }>({});
    const router = useRouter();
    const saving = ref(false);
    const loading = ref(true);
    const originalName = ref("");
    const names = ref(new Set<string>());
    const duplicate = computed(() => {
      const name = formData.name.trim();
      return name !== originalName.value && names.value.has(name);
    });
    const duplicateMessage = "该收支类型下已存在同名标签";
    watch(() => formData.name, () => { errors.name = []; });
    watch(() => formData.sign, () => { errors.sign = []; });
    const onSubmit = async (e: Event) => {
      e.preventDefault();
      if (loading.value || saving.value || duplicate.value) return;
      const payload = { ...formData, name: formData.name.trim() };
      const rules: Rules<typeof formData> = [
        { key: "name", type: "required", message: "必填" },
        {
          key: "name",
          type: "pattern",
          regex: /^.{1,4}$/,
          message: "只能填 1 到 4 个字符",
        },
        { key: "sign", type: "required", message: "必填" },
      ];
      Object.assign(errors, { name: [], sign: [] }, validate(payload, rules));
      if (hasError(errors)) return;
      saving.value = true;
      try {
        if (props.id) {
          await http.put(`/tags/${props.id}`, payload, { _mock: "tagEdit" });
        } else {
          await http.post("/tags", payload, { _mock: "tagCreate" });
        }
        router.back();
      } catch (error) {
        if (isTagConflict(error)) {
          errors.name = [duplicateMessage];
        } else {
          Toast.fail("保存失败，请检查标签后重试");
        }
      } finally {
        saving.value = false;
      }
    };

    onMounted(async () => {
      if (props.id) {
        try {
          const { data } = await http.get<Resource<Tag>>(`/tags/${props.id}`, {}, {
            _mock: "tagShow",
          });
          const { name, sign, kind } = data.resource;
          originalName.value = name.trim();
          Object.assign(formData, { name, sign, kind });
        } catch {
          Toast.fail("标签加载失败，请返回重试");
          return;
        }
      }
      try {
        const tags = await fetchAllTags(formData.kind);
        names.value = new Set(tags.filter(tag => tag.id !== props.id).map(tag => tag.name.trim()));
      } catch {
        // The API still checks the name atomically if this pre-check is unavailable.
      } finally {
        loading.value = false;
      }
    });
    return () => (
      <Form onSubmit={onSubmit}>
        <FormItem
          label="标签名（最多 4 个字符）"
          type="text"
          v-model={formData.name}
          disabled={saving.value}
          error={duplicate.value ? duplicateMessage : errors.name?.[0]}
        />
        <FormItem
          label={"符号 " + formData.sign}
          type="emojiSelect"
          tagKind={formData.kind}
          v-model={formData.sign}
          error={errors["sign"]?.[0]}
        />
        <FormItem>
          <p class={s.tips}>记账时长按标签即可进行编辑</p>
        </FormItem>
        <FormItem>
          <Button type="submit" class={[s.button]} disabled={loading.value || saving.value || duplicate.value}>
            确定
          </Button>
        </FormItem>
      </Form>
    );
  },
});
