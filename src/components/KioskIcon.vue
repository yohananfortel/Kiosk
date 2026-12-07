<script lang="ts">
import { defineComponent, h, useId, type PropType, type VNode } from 'vue';
import { getKioskIcon, type KioskIconName } from '../icons';
import type { SvgNode } from '../icons/types';

function renderSvgNode(node: SvgNode): VNode {
  return h(
    node.tag,
    node.attrs,
    node.children ? node.children.map(renderSvgNode) : undefined,
  );
}

/**
 * Універсальний компонент для рендерингу іконок із централізованого реєстру KIOSK_ICONS.
 */
export default defineComponent({
  name: 'KioskIcon',
  props: {
    name: {
      type: String as PropType<KioskIconName>,
      required: true,
    },
    size: {
      type: [Number, String],
      default: 24,
    },
    color: {
      type: String,
      default: undefined,
    },
    strokeWidth: {
      type: [Number, String],
      default: undefined,
    },
    label: {
      type: String,
      default: undefined,
    },
  },
  setup(props) {
    const uid = useId();

    return () => {
      const def = getKioskIcon(props.name);
      if (!def) return null;

      const isStroke = def.style === 'stroke';

      const rootAttrs: Record<string, unknown> = {
        viewBox: def.viewBox,
        width: props.size,
        height: props.size,
        fill: isStroke ? 'none' : 'currentColor',
        'aria-hidden': props.label ? undefined : 'true',
        role: props.label ? 'img' : undefined,
        'aria-label': props.label || undefined,
      };

      if (props.color) {
        rootAttrs.style = { color: props.color };
      }

      if (isStroke) {
        rootAttrs.stroke = 'currentColor';
        rootAttrs['stroke-width'] = props.strokeWidth ?? def.strokeWidth ?? 2;
        rootAttrs['stroke-linecap'] = 'round';
        rootAttrs['stroke-linejoin'] = 'round';
      }

      return h('svg', rootAttrs, def.render(uid).map(renderSvgNode));
    };
  },
});
</script>
