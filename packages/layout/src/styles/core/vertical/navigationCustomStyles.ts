import type { Theme } from '@mui/material/styles'
import {
  menuTokens,
  getVerticalNavBackdropColor,
  getVerticalNavContainerShadow,
} from '@serafort/theme'
import type { VerticalNavState } from '../../../menu/contexts/verticalNavContext'
import { menuClasses, verticalNavClasses } from '../../../menu/utils/menuClasses'

const navigationCustomStyles = (verticalNavOptions: VerticalNavState, theme: Theme) => {
  const { collapsedWidth, isCollapsed, isHovered, transitionDuration } = verticalNavOptions

  const collapsedNotHovered = isCollapsed && !isHovered

  return {
    color: theme.palette.text.primary,
    zIndex: theme.zIndex.drawer,
    [`& .${verticalNavClasses.header}`]: {
      paddingBlock: theme.spacing(menuTokens.vertical.header.paddingBlockSpacing),
      paddingInline: theme.spacing(
        menuTokens.vertical.header.paddingInlineStartSpacing,
        menuTokens.vertical.header.paddingInlineEndSpacing,
      ),

      ...(collapsedNotHovered && {
        // Only the brand mark is shown, so centre it in the rail: the menu
        // buttons below are centred in the same width, which puts every icon
        // on the logo's vertical axis.
        paddingInline: 0,
        justifyContent: 'center',
        '& a': {
          transform: 'none',
        },
      }),
      '& a': {
        transition: `transform ${transitionDuration}ms ease`,
      },
    },
    [`& .${verticalNavClasses.container}`]: {
      transition: theme.transitions.create(['inline-size', 'inset-inline-start', 'box-shadow'], {
        duration: transitionDuration,
        easing: 'ease-in-out',
      }),
      borderInlineEnd: `1px solid ${theme.palette.divider}`,
      // The sidebar is the largest chrome surface in the shell, and it painted
      // the paper colour flat, so no style preset could touch it. It now drops
      // to transparent whenever an effect is active (--effect-underlay) and
      // lets the inner StyledVerticalNavBgColorContainer carry the effect: the
      // translucent layer has to be the innermost one, or its backdrop-filter
      // would only ever blur this container sitting directly behind it.
      backgroundColor: `var(--effect-underlay, ${theme.palette.background.paper})`,
      ...getVerticalNavContainerShadow(theme, (theme as any).settings?.skin),
      '[data-skin="bordered"] &': {
        boxShadow: 'none',
        borderColor: theme.palette.divider,
      },
    },
    [`& .${menuClasses.root}`]: {
      paddingBlock: theme.spacing(menuTokens.vertical.root.paddingBlockSpacing),
      paddingInline: theme.spacing(
        collapsedNotHovered
          ? menuTokens.vertical.root.collapsedPaddingInlineSpacing
          : menuTokens.vertical.root.paddingInlineSpacing,
      ),
      transition: theme.transitions.create(['padding'], {
        duration: transitionDuration,
        easing: 'ease-in-out',
      }),
    },
    [`& .${verticalNavClasses.backdrop}`]: {
      backgroundColor: getVerticalNavBackdropColor(theme),
    },
  }
}

export default navigationCustomStyles
