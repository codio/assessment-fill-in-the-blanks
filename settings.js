(function () {
  let instructionsEditor = null

  const FIB_TOKENS = {
    REG_EX: 'regEx',
    ONE_OF: 'oneOf'
  }

  const tokenize = (text) => {
    const tokens = {
      blank: [],
      text: [],
      regexPositions: []
    }

    // Blanks with answers in the task text are represented as <<<text>>>
    const re = /((?:.|\n)*?)<<<(.+?)>>>/g
    let restTextIndex = 0
    for (;;) {
      const match = re.exec(text)
      if (match === null) {
        break
      }
      restTextIndex = re.lastIndex

      const leadingText = match[1]
      let blank = match[2]

      if (!leadingText) {
        tokens.text.push(leadingText)
      }

      blank = blank.trim()
      // regex
      if (
        blank.startsWith('/') &&
        blank.endsWith('/') &&
        blank.length > 1
      ) {
        tokens.regexPositions.push(tokens.blank.length)
        tokens.blank.push({
          type: FIB_TOKENS.REG_EX,
          value: blank
        })
      } else if (
        blank.startsWith('"') &&
        blank.endsWith('"') &&
        blank.split(/",\s*"/).length > 1
      ) {
        tokens.blank.push({
          type: FIB_TOKENS.ONE_OF,
          value: blank.substring(1, blank.length - 1).split(/",\s*"/)
        })
      } else {
        tokens.blank.push(blank)
      }
      // Push a placeholder token, so the view layer knows where to put blanks
      tokens.text.push(0)
    }

    if (restTextIndex !== text.length) {
       const restText = text.substring(restTextIndex)
      tokens.text.push(restText)
    }

    return tokens
  }

  const collectSettings = () => {
    const errors = []
    const instructions = instructionsEditor.getContent()
    const showValues = $('#show-possible-values').is(':checked')
    const distractors = !showValues ? '' : $('#distractors').val()
    const text = $('#text').val()
    const tokens = tokenize(text)

    !instructions && errors.push('Instructions field must be completed');
    !text && errors.push('Text field must be completed');
    if (!text.match(/<<</) || !text.match(/>>>/)) {
      errors.push('You have not provided Fill in the Blanks fields');
    }

    return {data: {instructions, showValues, distractors, _text: text, tokens}, errors};
  }

  const exportSettings = () => {
    const data = collectSettings();
    window.codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.EXPORT_SETTINGS_RESPONSE, data);
  }

  const applySettings = (settings = {}) => {
    instructionsEditor.setContent(settings.instructions || '')
    $('#distractors').val(settings.distractors || '');
    $('#text').val(settings._text || '');
    $('#show-possible-values').prop('checked', !!settings.showValues);
  }

  const processMessage = (jsonData) => {
    console.log('settings iframe processMessage', jsonData)
    try {
      const {method, data} = JSON.parse(jsonData);
      switch (method) {
        case window.codioAssessmentsHelper.METHODS.EXPORT_SETTINGS:
          exportSettings();
          break;
        case window.codioAssessmentsHelper.METHODS.GET_SETTINGS_RESPONSE:
          applySettings(data.settings);
          break;
      }
    } catch {}
  }

  const bindEvents = () => {
    const settingsEl = $('#settings-content')
    settingsEl.on('change', '#show-possible-values', function() {
      const container = $('.show-possible-values-distractors-container')
      this.checked ? container.removeClass('hide') : container.addClass('hide')
    })
  }

  const onLoad = async () => {
    window.codioAssessmentsHelper.registerMessageListener(processMessage)
    window.codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.GET_SETTINGS)
    bindEvents()
    instructionsEditor = window.codioAssessmentsHelper.initializeMarkdownEditor('instructions', 'instructions-command-bar')
  }

  window.addEventListener('load', onLoad);
})()
