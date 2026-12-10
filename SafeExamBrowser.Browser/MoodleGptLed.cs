/*
 * Copyright (c) 2026 ETH Zürich, IT Services
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

using System;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;

namespace SafeExamBrowser.Browser
{
	internal class MoodleGptLed
	{
		[DllImport("user32.dll")]
		private static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

		private const byte VK_CAPITAL = 0x14;
		private const uint KEYEVENTF_KEYUP = 0x0002;

		private bool _running = false;

		internal void Blink(int count)
		{
			if (_running || count < 1 || count > 10) return;
			_running = true;

			Task.Run(() =>
			{
				try
				{
					bool wasOn = Console.CapsLock;

					// Ensure Caps Lock starts OFF
					if (wasOn) Toggle();
					Thread.Sleep(200);

					for (int i = 0; i < count; i++)
					{
						Toggle(); // ON
						Thread.Sleep(300);
						Toggle(); // OFF
						if (i < count - 1) Thread.Sleep(300);
					}

					// Restore original state
					Thread.Sleep(200);
					if (Console.CapsLock != wasOn) Toggle();
				}
				finally
				{
					_running = false;
				}
			});
		}

		private void Toggle()
		{
			keybd_event(VK_CAPITAL, 0x45, 0, UIntPtr.Zero);
			keybd_event(VK_CAPITAL, 0x45, KEYEVENTF_KEYUP, UIntPtr.Zero);
		}
	}
}
