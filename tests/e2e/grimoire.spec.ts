import { test, expect } from "@playwright/test";

test.describe("Mundo de Tramas — Livro de Regras Digital Interativo", () => {
  test("fluxo completo: capa + mesa PBR -> Página 01 -> foco 3D -> zoom 3D -> miniaturas -> dados/calc -> notas persistentes -> busca -> marcadores -> leitura focada -> fechar", async ({
    page,
  }, testInfo) => {
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const isMobile = testInfo.project.name.includes("mobile");
    const shotDir = process.env.E2E_SHOT_DIR ?? "";

    await page.goto("/", { waitUntil: "networkidle" });

    // 1. Verifica todas as 10 imagens oficiais + capa acessíveis via HTTP 200
    const assetUrls = [
      "/books/livro-de-regras/cover.jpg",
      "/books/livro-de-regras/pages/page-02-perfis-e-classes.jpeg",
      "/books/livro-de-regras/pages/page-04-atributos-e-evolucao.png",
      "/books/livro-de-regras/pages/page-05-atributos-e-modificadores.png",
      "/books/livro-de-regras/pages/sistema-pericias-por-passos.jpg",
      "/books/livro-de-regras/pages/pericias-disponiveis.jpg",
      "/books/livro-de-regras/pages/page-06-ataques-por-passos.png",
      "/books/livro-de-regras/pages/sistema-defesa-combate.jpg",
      "/books/livro-de-regras/pages/sistema-de-armas.jpg",
      "/books/livro-de-regras/pages/armaduras-e-escudos.jpg",
      "/books/livro-de-regras/pages/page-07-dominio-magias-tecnicas.png",
    ];
    for (const url of assetUrls) {
      const res = await page.request.get(url);
      expect(res.status(), `Asset ${url} deve retornar 200`).toBe(200);
    }

    // 2. Capa fechada sobre mesa medieval PBR -> abre sempre na Página 01
    const openBtn = page.getByTestId("open-book-button");
    await expect(openBtn).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(800);

    if (shotDir && !isMobile) {
      // Simula leve hover para exibir brilho metálico na capa
      await page.mouse.move(780, 380);
      await page.waitForTimeout(350);
      await page.screenshot({ path: `${shotDir}/20-v3-closed-desktop.png` });
    }

    await openBtn.click();

    const pageIndicator = page.getByTestId("page-indicator");
    await expect(pageIndicator).toBeVisible({ timeout: 10000 });
    // Aguarda animação de abertura 3D assentar completamente (inclusive sob SwiftShader)
    await expect(page.getByTestId("book-scene-3d")).toHaveAttribute(
      "data-book-state",
      "OPEN",
      { timeout: 12000 }
    );
    await page.waitForTimeout(600);
    await expect(pageIndicator).toContainText("01");

    if (shotDir) {
      await page.screenshot({
        path: `${shotDir}/${isMobile ? "27-v3-open-mobile.png" : "30-v4-index-12pages.png"}`,
      });
    }

    // 3. Desktop: Foco 3D (DIR.), Zoom 3D direto, Miniaturas, Dados/Calc, Notas e Arraste
    if (!isMobile) {
      // Foco 3D na página direita
      const focusRight = page.getByTestId("btn-camera-focus-right");
      if (await focusRight.isVisible()) {
        await focusRight.click();
        await page.waitForTimeout(750);
        if (shotDir) {
          await page.screenshot({ path: `${shotDir}/22-v3-closeup-right-desktop.png` });
        }

        // Zoom 3D direto via botão +
        await page.getByTestId("btn-zoom-in").click();
        await page.waitForTimeout(450);
        await expect(page.getByTestId("zoom-3d-chip")).toBeVisible();
        if (shotDir) {
          await page.screenshot({ path: `${shotDir}/23-v3-zoom-3d-desktop.png` });
        }
        await page.getByTestId("btn-zoom-reset").click();
        await expect(page.getByTestId("zoom-3d-chip")).toBeHidden();

        await page.getByTestId("btn-camera-focus-spread").click();
        await page.waitForTimeout(750);
      }

      // Arraste parcial com cancelamento automático
      const scene = page.getByTestId("book-scene-3d");
      if (await scene.isVisible()) {
        const box = await scene.boundingBox();
        if (box) {
          const startX = box.x + box.width * 0.68;
          const startY = box.y + box.height * 0.65;
          await page.mouse.move(startX, startY);
          await page.mouse.down();
          await page.mouse.move(startX - 90, startY - 10, { steps: 8 });
          await page.mouse.up();
          await page.waitForTimeout(800);
          await expect(scene).toHaveAttribute("data-current-spread", "0");
        }
      }

      // Visão Geral (Miniaturas) com todas as 12 páginas -> salto para Pág. 05 (Perícias) e Pág. 09 (Armas & Armaduras)
      await page.getByTestId("btn-toggle-overview").click();
      await expect(page.getByTestId("page-overview-modal")).toBeVisible();
      await page.waitForTimeout(350);
      if (shotDir) {
        await page.screenshot({ path: `${shotDir}/34-v4-overview-12pages.png` });
      }
      await page.getByTestId("overview-card-page-5").click();
      await expect(page.getByTestId("page-overview-modal")).toBeHidden();
      await page.waitForTimeout(1500);
      await expect(pageIndicator).toContainText("05");
      if (shotDir) {
        await page.screenshot({ path: `${shotDir}/31-v4-pericias-spread.png` });
      }

      await page.getByTestId("btn-next-page").click();
      await page.waitForTimeout(1200);
      await expect(pageIndicator).toContainText("07");
      if (shotDir) {
        await page.screenshot({ path: `${shotDir}/32-v4-combate-spread.png` });
      }

      await page.getByTestId("btn-next-page").click();
      await page.waitForTimeout(1200);
      await expect(pageIndicator).toContainText("09");
      if (shotDir) {
        await page.screenshot({ path: `${shotDir}/33-v4-equipamentos-spread.png` });
      }

      // Ferramentas de Mesa: Rolador de Passos + Calculadora Oficial
      await page.getByTestId("btn-toggle-tools").click();
      await expect(page.getByTestId("tabletop-tools-drawer")).toBeVisible();
      await page.getByTestId("btn-roll-step-3").click();
      await expect(page.getByTestId("dice-roll-result")).toBeVisible();
      await page.getByTestId("tab-resource-calc").click();
      await page.getByTestId("btn-roll-levelup").click();
      await page.waitForTimeout(250);
      if (shotDir) {
        await page.screenshot({ path: `${shotDir}/25-v3-tabletop-tools.png` });
      }
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("tabletop-tools-drawer")).toBeHidden();

      // Anotações rápidas persistentes por página + Marcador 3D
      await page.getByTestId("btn-toggle-bookmarks").click();
      await page.getByTestId("btn-bookmark-current-page").click();
      await page.keyboard.press("Escape");

      await page.getByTestId("btn-toggle-notes").click();
      await expect(page.getByTestId("page-notes-drawer")).toBeVisible();
      await page
        .getByTestId("page-note-textarea")
        .fill("Nota da campanha: ataques mágicos usam 1d8 inicial para Magos.");
      await page.getByTestId("btn-save-note").click();
      await page.waitForTimeout(350);
      if (shotDir) {
        await page.screenshot({ path: `${shotDir}/26-v3-notes-and-ribbon.png` });
      }
      await page.keyboard.press("Escape");
    } else {
      // Mobile: testa o menu compacto "Mais"
      await page.getByTestId("btn-mobile-more").click();
      await page.waitForTimeout(250);
      if (shotDir) {
        await page.screenshot({ path: `${shotDir}/28-v3-mobile-more-popover.png` });
      }
      await page.keyboard.press("Escape");
    }

    // 4. Navegação pelo índice agrupado (Pág. 11 Domínio), busca por nova regra ("Katana" -> Pág. 09) e marcadores persistentes
    await page.getByTestId("btn-toggle-index").click();
    await expect(page.getByTestId("interactive-index-drawer")).toBeVisible();
    await page.getByTestId("index-item-page-11").click();
    await page.waitForTimeout(1600);
    await expect(pageIndicator).toContainText("11");

    await page.getByTestId("btn-toggle-search").click();
    await expect(page.getByTestId("rule-search-modal")).toBeVisible();
    await page.getByTestId("rule-search-input").fill("Katana");
    await page.getByTestId("search-result-page-9").click();
    await page.waitForTimeout(1600);
    await expect(pageIndicator).toContainText("09");

    await page.getByTestId("btn-toggle-bookmarks").click();
    const firstBookmark = page
      .locator('[data-testid^="bookmark-item-page-"]')
      .first();
    if (!(await firstBookmark.isVisible())) {
      await page.getByTestId("btn-bookmark-current-page").click();
    }
    await expect(firstBookmark).toBeVisible();

    // 5. Recarrega e confirma: reabrir sempre abre na Página 01, marcador e nota continuam salvos
    await page.reload({ waitUntil: "networkidle" });
    await page.getByTestId("open-book-button").click();
    await expect(page.getByTestId("book-scene-3d")).toHaveAttribute(
      "data-book-state",
      "OPEN",
      { timeout: 12000 }
    );
    await expect(pageIndicator).toContainText("01");
    await page.getByTestId("btn-toggle-bookmarks").click();
    await expect(
      page.locator('[data-testid^="bookmark-item-page-"]').first()
    ).toBeVisible();
    await page.keyboard.press("Escape");

    if (!isMobile) {
      await page.getByTestId("btn-toggle-notes").click();
      await expect(page.getByTestId("page-notes-drawer")).toContainText(
        "Nota da campanha"
      );
      await page.keyboard.press("Escape");
    }

    // 6. Modo de leitura focada + fechar livro
    await page.getByTestId("btn-focused-reading").click();
    await expect(page.getByTestId("reading-mode-overlay")).toBeVisible();
    await page.getByTestId("btn-exit-reading-mode").click();

    await page.getByTestId("btn-close-book").click();
    await expect(page.getByTestId("open-book-button")).toBeVisible({
      timeout: 10000,
    });

    expect(errors).toEqual([]);
  });
});
