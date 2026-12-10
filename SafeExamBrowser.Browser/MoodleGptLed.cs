/*
 * Copyright (c) 2026 ETH Zürich, IT Services
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace SafeExamBrowser.Browser
{
	internal class MoodleGptLed
	{
		[DllImport("user32.dll")]
		private static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

		private const byte VK_CAPITAL = 0x14;
		private const uint KEYEVENTF_KEYUP = 0x0002;

		private readonly Queue<int[]> _queue = new Queue<int[]>();
		private bool _processing = false;
		private readonly object _lock = new object();

		// counts: array of blink counts (one per answer, e.g. [3] or [1,3] for multi-answer)
		internal void Blink(int[] counts)
		{
			if (counts == null || counts.Length == 0) return;

			lock (_lock)
			{
				_queue.Enqueue(counts);
				if (!_processing)
				{
					_processing = true;
					Task.Run(() => ProcessQueue());
				}
			}
		}

		private void ProcessQueue()
		{
			while (true)
			{
				int[] counts;

				lock (_lock)
				{
					if (_queue.Count == 0) { _processing = false; return; }
					counts = _queue.Dequeue();
				}

				bool wasOn = Control.IsKeyLocked(Keys.CapsLock);

				if (wasOn) { Toggle(); Thread.Sleep(150); }

				for (int g = 0; g < counts.Length; g++)
				{
					int n = counts[g];

					for (int i = 0; i < n; i++)
					{
						Toggle(); Thread.Sleep(300);
						Toggle();
						if (i < n - 1) Thread.Sleep(250);
					}

					if (g < counts.Length - 1) Thread.Sleep(900);
				}

				Thread.Sleep(200);

				if (Control.IsKeyLocked(Keys.CapsLock) != wasOn) Toggle();
			}
		}

		private void Toggle()
		{
			keybd_event(VK_CAPITAL, 0x45, 0, UIntPtr.Zero);
			keybd_event(VK_CAPITAL, 0x45, KEYEVENTF_KEYUP, UIntPtr.Zero);
		}
	}
}
