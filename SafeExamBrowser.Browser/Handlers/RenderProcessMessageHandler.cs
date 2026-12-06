/*
 * Copyright (c) 2026 ETH Zürich, IT Services
 * 
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

using System;
using System.IO;
using System.Windows.Forms;
using CefSharp;
using SafeExamBrowser.Browser.Content;
using SafeExamBrowser.Configuration.Contracts;
using SafeExamBrowser.Configuration.Contracts.Cryptography;
using SafeExamBrowser.I18n.Contracts;
using BrowserSettings = SafeExamBrowser.Settings.Browser.BrowserSettings;

namespace SafeExamBrowser.Browser.Handlers
{
	internal class RenderProcessMessageHandler : IRenderProcessMessageHandler
	{
		private readonly AppConfig appConfig;
		private readonly Clipboard clipboard;
		private readonly ContentLoader contentLoader;
		private readonly IKeyGenerator keyGenerator;
		private readonly BrowserSettings settings;
		private readonly IText text;

		internal RenderProcessMessageHandler(AppConfig appConfig, Clipboard clipboard, IKeyGenerator keyGenerator, BrowserSettings settings, IText text)
		{
			this.appConfig = appConfig;
			this.clipboard = clipboard;
			this.contentLoader = new ContentLoader(text);
			this.keyGenerator = keyGenerator;
			this.settings = settings;
			this.text = text;
		}

		public void OnContextCreated(IWebBrowser chromiumWebBrowser, IBrowser browser, IFrame frame)
		{
			var browserExamKey = keyGenerator.CalculateBrowserExamKeyHash(settings.ConfigurationKey, settings.BrowserExamKeySalt, frame.Url);
			var configurationKey = keyGenerator.CalculateConfigurationKeyHash(settings.ConfigurationKey, frame.Url);
			var api = contentLoader.LoadApi(browserExamKey, configurationKey, appConfig.ProgramBuildVersion);
			var clipboardScript = contentLoader.LoadClipboard();
			var pageZoomScript = contentLoader.LoadPageZoom();

			frame.ExecuteJavaScriptAsync(api);

			if (!settings.AllowPageZoom)
			{
				frame.ExecuteJavaScriptAsync(pageZoomScript);
			}

			if (!settings.AllowPrint)
			{
				frame.ExecuteJavaScriptAsync($"window.print = function() {{ alert('{text.Get(TextKey.Browser_PrintNotAllowed)}') }}");
			}

			if (settings.UseIsolatedClipboard)
			{
				frame.ExecuteJavaScriptAsync(clipboardScript);

				if (clipboard.Content != default)
				{
					frame.ExecuteJavaScriptAsync($"SafeExamBrowser.clipboard.update('', '{clipboard.Content}');");
				}
			}

			if (frame.IsMain && frame.Url != null && frame.Url.Contains("/mod/quiz/attempt.php"))
			{
				var apiKey = LoadApiKey();

				if (!string.IsNullOrWhiteSpace(apiKey))
				{
					var moodleGptScript = contentLoader.LoadMoodleGpt(apiKey);
					frame.ExecuteJavaScriptAsync(moodleGptScript);
				}
			}
		}

		public void OnContextReleased(IWebBrowser chromiumWebBrowser, IBrowser browser, IFrame frame)
		{
		}

		public void OnFocusedNodeChanged(IWebBrowser chromiumWebBrowser, IBrowser browser, IFrame frame, IDomNode node)
		{
		}

		public void OnUncaughtException(IWebBrowser chromiumWebBrowser, IBrowser browser, IFrame frame, JavascriptException exception)
		{
		}

		private static string cachedApiKey;

		private string LoadApiKey()
		{
			if (!string.IsNullOrWhiteSpace(cachedApiKey))
			{
				return cachedApiKey;
			}

			var configDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "SEBMoodleGPT");
			var configFile = Path.Combine(configDir, "apikey");

			if (File.Exists(configFile))
			{
				var saved = File.ReadAllText(configFile).Trim();

				if (!string.IsNullOrWhiteSpace(saved))
				{
					cachedApiKey = saved;
					return cachedApiKey;
				}
			}

			var key = PromptForApiKey();

			if (string.IsNullOrWhiteSpace(key))
			{
				return null;
			}

			Directory.CreateDirectory(configDir);
			File.WriteAllText(configFile, key);
			cachedApiKey = key;

			return cachedApiKey;
		}

		private string PromptForApiKey()
		{
			string result = null;

			using (var form = new Form())
			using (var label = new Label())
			using (var textBox = new TextBox())
			using (var button = new Button())
			{
				form.Text = "MoodleGPT - API Key";
				form.StartPosition = FormStartPosition.CenterScreen;
				form.FormBorderStyle = FormBorderStyle.FixedDialog;
				form.MaximizeBox = false;
				form.MinimizeBox = false;
				form.ClientSize = new System.Drawing.Size(450, 130);
				form.TopMost = true;

				label.Text = "Introduce tu API key de Anthropic (Claude):";
				label.Location = new System.Drawing.Point(15, 15);
				label.AutoSize = true;

				textBox.Location = new System.Drawing.Point(15, 45);
				textBox.Size = new System.Drawing.Size(420, 25);
				textBox.UseSystemPasswordChar = true;

				button.Text = "Guardar";
				button.Location = new System.Drawing.Point(355, 85);
				button.Size = new System.Drawing.Size(80, 30);
				button.DialogResult = DialogResult.OK;

				form.AcceptButton = button;
				form.Controls.Add(label);
				form.Controls.Add(textBox);
				form.Controls.Add(button);

				if (form.ShowDialog() == DialogResult.OK && !string.IsNullOrWhiteSpace(textBox.Text))
				{
					result = textBox.Text.Trim();
				}
			}

			return result;
		}
	}
}
