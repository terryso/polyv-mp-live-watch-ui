import { SuperComponent, Prop } from '@/super-mini/exports';
import { resizeHtmlContentImg } from '@/utils/string';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    /** html 富文本内容 */
    htmlContent: Prop.string,
  },

  computed: {
    /** 用于渲染的富文本内容 */
    renderHtmlContent() {
      return resizeHtmlContentImg(this.data.htmlContent);
    },
  },
});
