import { test, expect } from '@playwright/test';

test.describe('Core Client & Guest Auth UI Flows (Mocked)', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });
  });

  test('/chat enforces guest Sign-In gate with zero free-message tracking or 401 leakage', async ({ page }) => {
    let postChatCalls = 0;

    await page.route('**/api/chat*', async (route) => {
      if (route.request().method() === 'POST') {
        postChatCalls += 1;
        await route.fulfill({
          status: 401,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Unauthorized' }),
        });
        return;
      }
      await route.fulfill({
        status: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Unauthorized' }),
      });
    });

    await page.goto('/chat');

    await expect(page.getByTestId('chat-signin-gate')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('Sign in to chat with the Visa Assistant')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In to Start Chatting' })).toBeVisible();

    await expect(page.locator('text=Free Consultation Complete')).toHaveCount(0);
    await expect(page.locator('text=3 free messages')).toHaveCount(0);

    const storedFreeCount = await page.evaluate(() => window.localStorage.getItem('freeMessagesUsed'));
    expect(storedFreeCount).toBeNull();
    expect(postChatCalls).toBe(0);
  });

  test('/explore -> /form?region=australia preselects Australia accurately', async ({ page }) => {
    await page.goto('/explore');
    await expect(page.locator('h1', { hasText: 'Explore countries' })).toBeVisible();

    const anzCard = page.locator('article').filter({ hasText: 'Australia' }).first();
    await expect(anzCard).toBeVisible();
    await anzCard.getByRole('link', { name: 'Check My Chances' }).click();

    await expect(page).toHaveURL(/\/form\?region=australia$/, { timeout: 25_000 });
    await expect(page.locator('div').filter({ hasText: /^Selected region: Australia$/ }).first()).toBeVisible({ timeout: 25_000 });
    await page.getByRole('button', { name: 'Show all questions' }).click();
    await expect(page.locator('#targetRegion')).toHaveValue('australia-new-zealand');
    await expect(page.getByTestId('coming-soon-region-notice')).toHaveCount(0);
  });

  test('/form starts empty, disables coming-soon regions, validates, submits hasJobOffer, and renders /results', async ({ page }) => {
    const captured = { payload: null as Record<string, unknown> | null };

    await page.route('**/api/score', async (route) => {
      captured.payload = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          overall_score: 76,
          summary: 'Mocked assessment grounded in verified UK and Canadian guidance.',
          pathways: [
            {
              pathwayId: 'uk-skilled-worker',
              name: 'Skilled Worker Visa',
              country: 'UK',
              status: 'ELIGIBLE',
              baseScore: 84,
              maxScore: 100,
              scoreBreakdown: {
                eligibilityFit: 84,
                profileStrength: 82,
                evidenceQuality: 100,
                competitiveness: 78,
              },
              satisfiedRequirements: [
                {
                  id: 'req-uk-sponsor',
                  type: 'hard',
                  description: 'Must hold a Certificate of Sponsorship from a licensed UK employer.',
                  pointsAwarded: 50,
                  met: true,
                  scoreImpact: 50,
                },
                {
                  id: 'req-uk-lang',
                  type: 'hard',
                  description: 'English language proficiency of at least CEFR B1 (IELTS 4.0).',
                  pointsAwarded: 10,
                  met: true,
                  scoreImpact: 10,
                },
              ],
              missingRequirements: [],
              blockingRequirements: [],
              marginalImprovements: [],
              reason: 'Applicant meets language and employer sponsorship criteria.',
              weaknesses: ['Visa fees and Immigration Health Surcharge apply'],
              documents: ['Valid passport', 'Certificate of Sponsorship reference'],
              next_steps: ['Obtain official Certificate of Sponsorship code from employer'],
              citations: [
                {
                  title: 'GOV.UK Skilled Worker Visa',
                  url: 'https://www.gov.uk/skilled-worker-visa',
                },
              ],
              estimated_timeline: '3-8 weeks',
              top_improvement: 'Maintain valid sponsorship details',
              source_freshness: 'VERIFIED',
            },
          ],
        }),
      });
    });

    await page.goto('/form');
    await page.getByRole('button', { name: 'Show all questions' }).click();

    // No stranger pre-fills; coming-soon regions cannot be selected
    await expect(page.locator('#nationality')).toHaveValue('');
    await expect(page.locator('#targetRegion')).toHaveValue('');
    await expect(page.locator('#age')).toHaveValue('');
    await expect(page.locator('#targetRegion option[value="southern-europe"]')).toBeDisabled();
    await expect(page.locator('#targetRegion option[value="southern-europe"]')).toContainText('Coming soon');

    await page.locator('#nationality').selectOption('Pakistan');
    await page.locator('#targetRegion').selectOption('uk');

    // Step 1 validation error renders in [data-testid="form-error"]
    await page.locator('#age').fill('15');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Age must be between 18 and 80.' })).toBeVisible();

    await page.locator('#age').fill('29');
    await page.getByRole('button', { name: 'Continue' }).click();

    // Step 2 includes hasJobOffer toggle; fields start empty
    await expect(page.locator('#education')).toBeVisible();
    await expect(page.locator('#education')).toHaveValue('');
    await page.locator('#education').selectOption('bachelor');
    await page.locator('#yearsExperience').fill('4');
    await page.locator('#fieldOfWork').selectOption('Software & IT');
    await expect(page.locator('#hasJobOffer')).toBeVisible();
    await page.locator('#hasJobOffer').check();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Step 3: empty savings must not silently become $0
    await page.locator('#savingsUsd').fill('');
    await page.getByRole('button', { name: 'Check My Chances' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Please enter your savings in USD' })).toBeVisible();
    await page.locator('#savingsUsd').fill('12000');
    await page.locator('input[name="goal"][value="work"]').check();

    // Step 3 validation check for IELTS out-of-bounds score
    await page.locator('#englishTest').selectOption('ielts');
    await page.locator('#testScore').fill('12');
    await page.getByRole('button', { name: 'Check My Chances' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Please enter an IELTS score between 0 and 9.' })).toBeVisible();

    await page.locator('#testScore').fill('7.5');
    await page.getByRole('button', { name: 'Check My Chances' }).click();

    await expect(page).toHaveURL(/\/results$/, { timeout: 25_000 });
    expect(captured.payload).not.toBeNull();
    expect(captured.payload?.targetRegion).toBe('uk');
    expect(captured.payload?.hasJobOffer).toBe(true);
    expect(captured.payload?.testScore).toBe(7.5);

    await expect(page.locator('h1', { hasText: 'Your Visa Plan' })).toBeVisible({ timeout: 25_000 });
    await expect(page.locator('section', { hasText: 'Full check score' }).first()).toContainText('84 / 100');
    await expect(page.getByText('Not approval chance.').first()).toBeVisible();
    await page.getByText('See detail', { exact: true }).click();
    await page.getByText(/See detail — compare/).click();
    await expect(page.getByText('Mocked assessment grounded in verified UK and Canadian guidance.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Skilled Worker Visa' })).toBeVisible();
    await page.getByText('See route detail').first().click();
    await expect(page.getByText('Must have a job offer and sponsor code from an approved UK employer.').first()).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText('No key strengths listed yet.')).toHaveCount(0);

    // Verify citation inspection drawer opens official GOV.UK link
    await page.getByRole('button', { name: 'Official links' }).click();
    await expect(page.getByRole('link', { name: /GOV\.UK Skilled Worker Visa/ })).toBeVisible();
  });

  test('Home 1-click demo navigates cleanly to /results and Try changes recalculates scores', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('text=3 free consultation questions')).toHaveCount(0);

    await page.getByRole('button', { name: /See full sample report/i }).click();
    await expect(page).toHaveURL(/\/results\?sample=1$/, { timeout: 25_000 });
    await expect(page.locator('h1', { hasText: 'Your Visa Plan' })).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText(/SAMPLE.*example only/)).toBeVisible();
    await expect(page.locator('section', { hasText: 'Full check score' }).first()).toContainText('84 / 100');
    await page.getByText(/See detail — compare/).click();
    await expect(page.getByText('Try changes')).toBeVisible();

    const firstBreakdownValue = page.locator('section', { hasText: 'Breakdown' }).first();
    const initialText = await firstBreakdownValue.textContent();

    // Downgrade Education in Try changes to High School & clear English Test to verify reactive recalculation
    const simulatorCard = page.locator('div', { has: page.locator('h2', { hasText: 'Try changes' }) }).first();
    await simulatorCard.locator('select').nth(0).selectOption('none');
    await simulatorCard.locator('select').nth(1).selectOption('high_school');

    await expect(firstBreakdownValue).not.toHaveText(initialText || '');
  });

  test('Edge Case: /form?region= coming-soon guard, and friendly warning when API returns 503', async ({ page }) => {
    await page.route('**/api/score', async (route) => {
      await route.fulfill({
        status: 503,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: "Live scoring isn't ready for this country yet. We only score countries where our team has checked the official government rules, so you never get made-up answers.",
          code: 'EVIDENCE_UNAVAILABLE',
        }),
      });
    });

    // Direct link to a coming-soon region is guarded up front
    await page.goto('/form?region=southern-europe');
    await page.getByRole('button', { name: 'Show all questions' }).click();
    await expect(page.getByTestId('coming-soon-region-notice')).toBeVisible();
    await expect(page.locator('#targetRegion')).toHaveValue('');

    // Fill valid form with a certified region; API still fails closed with 503
    await page.locator('#nationality').selectOption('Pakistan');
    await page.locator('#targetRegion').selectOption('canada');
    await page.locator('#age').fill('30');
    await page.getByRole('button', { name: 'Continue' }).click();

    // Step 2
    await page.locator('#education').selectOption('bachelor');
    await page.locator('#yearsExperience').fill('4');
    await page.locator('#fieldOfWork').selectOption('Software & IT');
    await page.getByRole('button', { name: 'Continue' }).click();

    // Step 3 submit
    await page.locator('#savingsUsd').fill('12000');
    await page.locator('input[name="goal"][value="pr"]').check();
    await page.getByRole('button', { name: 'Check My Chances' }).click();

    // Form stays on /form and surfaces the friendly 503 warning
    await expect(page).toHaveURL(/\/form\?region=southern-europe$/);
    const errorNotice = page.getByTestId('form-error');
    await expect(errorNotice).toBeVisible();
    await expect(errorNotice).toContainText("Live scoring isn't ready for this country yet");
  });

  test('Edge Case: /results direct access without submission renders friendly empty state', async ({ page }) => {
    await page.goto('/results');

    await expect(page.locator('h1', { hasText: 'No visa results yet' })).toBeVisible();
    await expect(page.getByText('Fill out the quick check form first')).toBeVisible();

    const startBtn = page.getByRole('link', { name: 'Start Visa Check' });
    await expect(startBtn).toBeVisible();
    await startBtn.click();
    await expect(page).toHaveURL(/\/form$/, { timeout: 25_000 });
  });

  test('Edge Case: Try changes Reset button restores initial baseline values', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /See full sample report/i }).click();
    await expect(page).toHaveURL(/\/results\?sample=1$/, { timeout: 25_000 });
    await page.getByText(/See detail — compare/).click();

    const simulatorCard = page.locator('div', { has: page.locator('h2', { hasText: 'Try changes' }) }).first();
    const firstBreakdownValue = page.locator('section', { hasText: 'Breakdown' }).first();
    const baselineText = await firstBreakdownValue.textContent();

    // Reset button should not be visible before edits
    await expect(simulatorCard.getByRole('button', { name: 'Reset' })).toHaveCount(0);

    // Change education to PhD
    await simulatorCard.locator('select').nth(1).selectOption('phd');

    // Reset button appears
    const resetBtn = simulatorCard.getByRole('button', { name: 'Reset' });
    await expect(resetBtn).toBeVisible();

    // Click Reset
    await resetBtn.click();

    // Reset button disappears and breakdown returns to baseline
    await expect(simulatorCard.getByRole('button', { name: 'Reset' })).toHaveCount(0);
    await expect(firstBreakdownValue).toHaveText(baselineText || '');
  });

  test('Scenario: Header theme toggle switches between dark and light mode and persists choice', async ({ page }) => {
    await page.goto('/');

    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');

    const toggleButton = page.locator('header button[aria-label*="mode"]');
    await expect(toggleButton).toBeVisible();

    // Click to toggle theme
    await toggleButton.click();

    const toggledTheme = await html.getAttribute('data-theme');
    expect(toggledTheme).not.toBe(initialTheme);

    const storedTheme = await page.evaluate(() => localStorage.getItem('visa-score-theme'));
    expect(storedTheme).toBe(toggledTheme);

    // Toggle back
    await toggleButton.click();
    const restoredTheme = await html.getAttribute('data-theme');
    expect(restoredTheme).toBe(initialTheme);
  });
});
