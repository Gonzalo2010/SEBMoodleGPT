[Setup]
AppName=Safe Exam Browser
AppVersion=3.9.0
DefaultDirName={autopf}\SafeExamBrowser
DefaultGroupName=Safe Exam Browser
OutputBaseFilename=SafeExamBrowser-Setup
OutputDir=..\InstallerOutput
Compression=lzma2
SolidCompression=yes
ArchitecturesAllowed=x64
DisableProgramGroupPage=yes

[Dirs]
Name: "{localappdata}\SafeExamBrowser\Temp"

[Registry]
Root: HKCU; Subkey: "Software\Classes\.seb"; ValueType: string; ValueData: "SafeExamBrowser"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\SafeExamBrowser"; ValueType: string; ValueData: "Safe Exam Browser Configuration"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\SafeExamBrowser\shell\open\command"; ValueType: string; ValueData: """{app}\SafeExamBrowser.exe"" ""%1"""; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\seb"; ValueType: string; ValueData: "Safe Exam Browser"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\seb"; ValueName: "URL Protocol"; ValueType: string; ValueData: ""; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\seb\DefaultIcon"; ValueType: string; ValueData: """{app}\SafeExamBrowser.exe"",0"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\seb\shell\open\command"; ValueType: string; ValueData: """{app}\SafeExamBrowser.exe"" ""%1"""; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\sebs"; ValueType: string; ValueData: "Safe Exam Browser"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\sebs"; ValueName: "URL Protocol"; ValueType: string; ValueData: ""; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\sebs\DefaultIcon"; ValueType: string; ValueData: """{app}\SafeExamBrowser.exe"",0"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\sebs\shell\open\command"; ValueType: string; ValueData: """{app}\SafeExamBrowser.exe"" ""%1"""; Flags: uninsdeletekey

[Files]
Source: "..\artifacts\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\Safe Exam Browser"; Filename: "{app}\SafeExamBrowser.exe"
Name: "{autodesktop}\Safe Exam Browser"; Filename: "{app}\SafeExamBrowser.exe"; Tasks: desktopicon

[Tasks]
Name: "desktopicon"; Description: "Crear acceso directo en el escritorio"; GroupDescription: "Iconos adicionales:"

[Code]
var
  ConfigPage: TWizardPage;
  ModelCombo: TNewComboBox;
  ApiKeyEdit: TNewEdit;

procedure InitializeWizard;
var
  ModelLabel, KeyLabel, HintLabel: TNewStaticText;
begin
  ConfigPage := CreateCustomPage(wpSelectDir,
    'Configurar IA',
    'Elige el modelo de IA e introduce tu API key.');

  ModelLabel := TNewStaticText.Create(ConfigPage);
  ModelLabel.Parent := ConfigPage.Surface;
  ModelLabel.Caption := 'Modelo:';
  ModelLabel.Top := 10;
  ModelLabel.Left := 0;

  ModelCombo := TNewComboBox.Create(ConfigPage);
  ModelCombo.Parent := ConfigPage.Surface;
  ModelCombo.Top := 30;
  ModelCombo.Left := 0;
  ModelCombo.Width := 350;
  ModelCombo.Style := csDropDownList;
  ModelCombo.Items.Add('Claude Sonnet 5.5 (Anthropic)');
  ModelCombo.Items.Add('Claude Haiku 5.5 (Anthropic)');
  ModelCombo.Items.Add('GPT-4o (OpenAI)');
  ModelCombo.Items.Add('GPT-4o mini (OpenAI)');
  ModelCombo.Items.Add('Gemini 2.5 Flash (Google)');
  ModelCombo.Items.Add('Gemini 2.5 Pro (Google)');
  ModelCombo.ItemIndex := 0;

  KeyLabel := TNewStaticText.Create(ConfigPage);
  KeyLabel.Parent := ConfigPage.Surface;
  KeyLabel.Caption := 'API Key:';
  KeyLabel.Top := 70;
  KeyLabel.Left := 0;

  ApiKeyEdit := TNewEdit.Create(ConfigPage);
  ApiKeyEdit.Parent := ConfigPage.Surface;
  ApiKeyEdit.Top := 90;
  ApiKeyEdit.Left := 0;
  ApiKeyEdit.Width := 420;
  ApiKeyEdit.PasswordChar := '*';

  HintLabel := TNewStaticText.Create(ConfigPage);
  HintLabel.Parent := ConfigPage.Surface;
  HintLabel.Caption := 'Se guarda en tu equipo y no se comparte con nadie.';
  HintLabel.Top := 125;
  HintLabel.Left := 0;
  HintLabel.Font.Color := clGray;
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = ConfigPage.ID then
  begin
    if Trim(ApiKeyEdit.Text) = '' then
    begin
      MsgBox('Debes introducir una API key para continuar.', mbError, MB_OK);
      Result := False;
    end;
  end;
end;

function GetProviderAndModel: String;
begin
  case ModelCombo.ItemIndex of
    0: Result := 'anthropic' + #10 + 'claude-sonnet-4-20250514';
    1: Result := 'anthropic' + #10 + 'claude-haiku-4-20250414';
    2: Result := 'openai' + #10 + 'gpt-4o';
    3: Result := 'openai' + #10 + 'gpt-4o-mini';
    4: Result := 'gemini' + #10 + 'gemini-2.5-flash';
    5: Result := 'gemini' + #10 + 'gemini-2.5-pro';
  else
    Result := 'anthropic' + #10 + 'claude-sonnet-4-20250514';
  end;
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  ConfigDir, ConfigContent: String;
begin
  if CurStep = ssPostInstall then
  begin
    ConfigDir := ExpandConstant('{userappdata}\SafeExamBrowser');
    ForceDirectories(ConfigDir);
    ConfigContent := GetProviderAndModel + #10 + Trim(ApiKeyEdit.Text);
    SaveStringToFile(ConfigDir + '\config', ConfigContent, False);
  end;
end;
