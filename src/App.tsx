/**
 * Application root: theme, motion configuration and routing.
 *
 * `MotionConfig reducedMotion="user"` makes every Motion animation in the
 * application honour the OS preference without each component checking.
 */

import { CssBaseline, ThemeProvider } from '@mui/material';
import { MotionConfig } from 'motion/react';
import { BrowserRouter } from 'react-router-dom';
import theme from './theme/theme';
import { AppRoutes } from './routes/AppRoutes';
import { StructuredData } from './components/common/StructuredData';
import { useInputModality } from './hooks/useInputModality';

export function App() {
  // Records pointer vs keyboard on <html>, so the gold focus ring is shown to
  // people navigating by keyboard and not to people clicking photographs.
  useInputModality();

  return (
    <ThemeProvider theme={theme} defaultMode="light">
      <CssBaseline />
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <StructuredData />
          <AppRoutes />
        </BrowserRouter>
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
