import { isAxiosError } from "axios";
import { computed, onMounted, reactive, ref } from "vue";
import { tagPresets } from "../config/tagPresets";
import { http } from "./Http";

export const isTagConflict = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 409;

export const fetchAllTags = async (kind: Tag["kind"]) => {
  const all: Tag[] = [];
  for (let page = 1; ; page++) {
    const { data } = await http.get<Resources<Tag>>(
      "/tags", { kind, page, limit: 100 }, { _mock: "tagIndex" }
    );
    all.push(...data.resources);
    if (!data.resources.length || all.length >= data.pager.count) return all;
  }
};

export const useTags = (kind: Tag["kind"]) => {
  const tags = ref<Tag[]>([]);
  const loading = ref(false);
  const failed = ref(false);
  const presets = computed(() => {
    const names = new Set(tags.value.map(tag => tag.name.trim()));
    return tagPresets[kind].filter(tag => !names.has(tag.name));
  });

  // Check every page before offering a preset, even for accounts with many tags.
  const fetchTags = async () => {
    if (loading.value) return;
    loading.value = true;
    failed.value = false;
    try {
      tags.value = await fetchAllTags(kind);
    } catch {
      failed.value = true;
    } finally {
      loading.value = false;
    }
  };

  const savePreset = async (name: string) => {
    const findTag = () => tags.value.find(tag => tag.name.trim() === name);
    const existing = findTag();
    if (existing) return existing.id;
    const preset = tagPresets[kind].find(tag => tag.name === name);
    if (!preset || loading.value || failed.value) throw new Error("请重新加载标签");
    try {
      const { data } = await http.post<Resource<Tag>>(
        "/tags", { kind, ...preset }, { _mock: "tagCreate", _autoLoading: true }
      );
      // Keep the new tag for retries if the subsequent item request fails.
      tags.value.unshift(data.resource);
      return data.resource.id;
    } catch (error) {
      // Another tab may have saved this preset after we loaded the list.
      if (isTagConflict(error)) {
        await fetchTags();
        const saved = findTag();
        if (saved) return saved.id;
      }
      throw error;
    }
  };

  onMounted(fetchTags);
  return reactive({ kind, tags, presets, loading, failed, fetchTags, savePreset });
};
