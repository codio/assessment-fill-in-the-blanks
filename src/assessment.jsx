import React, {useEffect, useEffectEvent, useState} from 'react'
import _ from 'lodash'

import Result, {isCorrectAnswer} from "./components/result";
import parse from './html-parser'
import Dropdown from "./components/dropdown";
import Blank from "./components/blank";
import {calculateTokesInfo, mathjaxRefresh, replaceLastSpaceWithNbsp} from "./helper";

const taskId = location.hash.substring(1)

const getPossibleAnswers = (assessment) => {
  return _.filter(assessment.source.settings.tokens.text, val => val === 0).length
}

const getInitialValues = (assessment, assessmentOptions, result, state) => {
  const {useSubmitButtons, isDisabled} = assessmentOptions
  const active = state?.active || []
  const answered = result?.state &&
    ![window.codioAssessmentsHelper.States.PROGRESS, window.codioAssessmentsHelper.States.RESET].includes(result.state)

  const draft = !_.isArray(active) ? _.values(active) : _.clone(active)

  if (!answered) {
    return draft
  }

  if (!isDisabled && !useSubmitButtons &&
    window.codioAssessmentsHelper.isCanAnswerAgain(assessment, result) && draft) {
    return draft
  }
  return result.current
}

const isAnswerFullyCorrect = (result, source) => {
  if (!result?.right || _.isEmpty(result.right)) {
    return false
  }
  if (source.points === 0) {
    const correctAnswersCount = result.current.filter(
      (_, index) => isCorrectAnswer(result.current[index], result.right[index])).length
    return result.right.length === correctAnswersCount
  }
  return result.state === window.codioAssessmentsHelper.States.PASS && source.points === result.points
}

const Assessment = () => {
  const [assessment, setAssessment] = useState(null);
  const [assessmentOptions, setAssessmentOptions] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [values, setValues] = useState(() => null)
  const [possibleAnswers, setPossibleAnswers] = useState(null)
  const [tokensInfo, setTokensInfo] = useState(null)

  useEffect(() => {
    mathjaxRefresh()
  })

  useEffect(() => {
    const answers = assessment ? getPossibleAnswers(assessment) : null
    setPossibleAnswers(answers)
    const tokensInfo = assessment ? calculateTokesInfo(assessment.source.settings) : null
    setTokensInfo(tokensInfo)
  }, [assessment]);

  const applyState = (data) => {
    setCurrentData(data)
    const {state, result, ...dataWithoutState} = data
    dataWithoutState.assessment && setAssessment(dataWithoutState.assessment)
    dataWithoutState.options && setAssessmentOptions(dataWithoutState.options)
    if (assessmentOptions) {
      return
    }
    const values = getInitialValues(
      dataWithoutState.assessment,
      dataWithoutState.options,
      result,
      state
    )
    setValues(values)
  }

  const onMessage = useEffectEvent(jsonData => {
    try {
      const {method, data} = JSON.parse(jsonData)
      console.log('assessment iframe processMessage', jsonData, method, data)
      switch (method) {
        case window.codioAssessmentsHelper.METHODS.GET_STYLES_RESPONSE:
          window.codioAssessmentsHelper.addStyle(data.css)
          break
        case window.codioAssessmentsHelper.METHODS.GET_STATE_RESPONSE:
          setProcessing(false)
          applyState(data)
          break
        case window.codioAssessmentsHelper.METHODS.CALLBACK: {
          window.codioAssessmentsHelper.processCallback(data)
          break
        }
      }
    } catch {}
  })

  useEffect(() => {
    window.codioAssessmentsHelper.registerMessageListener(onMessage)
    window.codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.GET_STATE)
    window.codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.GET_STYLES)

    window.codioAssessmentsHelper.addBodyHeightListener()
  }, []);

  const onUnblockButton = (event) => {
    event.preventDefault()
    codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.UNBLOCK)
  }

  const onResetButton = (event) => {
    event.preventDefault()
    codioAssessmentsHelper.send(window.codioAssessmentsHelper.METHODS.RESET)
    saveState([])
    setValues([])
  }

  const onCheckButton = useEffectEvent((event) => {
    event.preventDefault()
    setProcessing(true)
    window.codioAssessmentsHelper.send(
      window.codioAssessmentsHelper.METHODS.SUBMIT_ANSWER,
      {result: {action: values}}
    )
  })

  const saveState = useEffectEvent((values) => {
    window.codioAssessmentsHelper.send(
      window.codioAssessmentsHelper.METHODS.SET_STATE, {
        state: {active: values}
      }
    )
  })

  const renderGuidance = (answered) => {
    const {result} = currentData || {}
    const guidance = window.codioAssessmentsHelper.calculateGuidance(
      !assessmentOptions.eduStartedAssignment,
      assessmentOptions.showAsTeacher,
      answered,
      assessment.source,
      result ?
        {
          answerGuidance: result.guidance,
          answerPoints: result.points,
          attemptsCount: result.usedAttempts,
          passed: result.state === window.codioAssessmentsHelper.States.PASS,
          isCompletedAndReleased: window.codioAssessmentsHelper.calculateCompletedAndReleased(
            assessmentOptions.eduStartedAssignment
          )
        } : {}
    )
    if (!guidance) {
      return null
    }

    return (
      <div className="codio-assessment-guidance-container">
        <div
          className="codio-assessment-guidance-text"
          dangerouslySetInnerHTML={{__html: guidance}}
        />
      </div>
    )
  }

  const getAssessmentState = () => {
    const {source} = assessment
    const {result} = currentData || {}
    const {showAsTeacher, showUnblock, owner} = assessmentOptions

    const answered = result?.state && result.state !== window.codioAssessmentsHelper.States.RESET
    const filledOut = possibleAnswers === _.compact(values).length
    const answerFullyCorrect = answered && isAnswerFullyCorrect(result, source)
    const usedAttempts = result?.usedAttempts || 0
    const canAnswerAgain = !source.maxAttemptsCount || usedAttempts < source.maxAttemptsCount
    const isDisabled = assessmentOptions.isDisabled || processing || !filledOut ||
      answered && (!canAnswerAgain || answerFullyCorrect)
    const showModify = showUnblock && !answered
    const teacherInStudentsProject = showAsTeacher && !owner

    return {
      answered,
      canAnswerAgain,
      usedAttempts,
      answerFullyCorrect,
      isDisabled,
      showModify,
      teacherInStudentsProject
    }
  }

  const onInputChange = (index, value) => {
    setValues(values => {
      const newValues = _.clone(values)
      newValues[index] = value
      return newValues
    })
  }

  const onInputBlur = () => {
    saveState(values)
  }

  const getBlanksText = () => {
    const assessmentState = getAssessmentState()
    const {source} = assessment
    const {result} = currentData || {}
    const {isDisabled, showAsTeacher, showUnblock, eduStartedAssignment} = assessmentOptions
    const {rendered, showValues} = source.settings
    const {blank, regexPositions} = tokensInfo
    const {answered} = assessmentState
    let InputComponent = showValues ? Dropdown : Blank
    const onChange = (index) => onInputChange.bind(this, index)
    const onBlur = onInputBlur.bind(this)
    const answerFullyCorrect = answered && isAnswerFullyCorrect(result, source)
    const usedAttempts = result && result.usedAttempts
    const canAnswerAgain = !source.maxAttemptsCount || usedAttempts < source.maxAttemptsCount
    const disableInput = isDisabled || (showUnblock && !answered) || answered && (!canAnswerAgain || answerFullyCorrect)

    let i = 0
    let nodeKey = 0

    const instructions = [{
      shouldProcessNode: function (node) {
        return node.data && node.data.match(/%%%blank%%%/)
      },
      processNode: function (node) {
        const nodes = node.data.split('%%%').map((part, j) => {
          if (part === 'blank') {
            let res
            if (answered && (!canAnswerAgain || answerFullyCorrect)) {
              const showExpectedAnswer = window.codioAssessmentsHelper.calculateShowExpectedAnswer(
                eduStartedAssignment,
                source.showExpectedAnswerOption
              )
              const showAnswer = showAsTeacher || showExpectedAnswer
              const expectedAnswer = (source.expectedAnswers && source.expectedAnswers[i]) ||
                (result.right && result.right[i])
              res = (
                <Result
                  key={`r-${taskId}-${i}-${j}`}
                  current={result.current && result.current[i] || ''}
                  right={(showAnswer && expectedAnswer) || null}
                />
              )
            } else {
              if (_.includes(regexPositions, i)) {
                InputComponent = Blank
              } else {
                InputComponent = showValues ? Dropdown : Blank
              }
              res = (
                <InputComponent
                  key={`i-${taskId}-${i}-${j}`}
                  blanks={blank}
                  value={values[i]}
                  onChange={onChange(i)}
                  onBlur={onBlur}
                  disabled={disableInput}
                />
              )
            }

            i++
            return res
          }

          return (
            <div
              key={`p-${taskId}-${i}-${j}`}
              style={{display: 'inline'}}
              dangerouslySetInnerHTML={{__html: replaceLastSpaceWithNbsp(part)}}
            >
            </div>
          )
        })

        nodeKey++
        return (
          <div key={`${taskId}-${nodeKey}`} style={{display: 'inline'}}>
            {nodes}
          </div>
        )
      }
    }]

    return parse(instructions, rendered)
  }

  if (!tokensInfo) {
    return null
  }

  let name = null
  if (assessment.source.showName) {
    name = (
      <h3 className="codio-assessment-name">{assessment.source.name}</h3>
    )
  }

  const assessmentState = getAssessmentState()

  const {useSubmitButtons, owner} = assessmentOptions

  let unBlockBtn = null
  if (!assessmentState.teacherInStudentsProject && assessmentState.showModify) {
    unBlockBtn = (
      <button
        className='unblock-button codio-assessment-button'
        onClick={onUnblockButton}
      >Modify answer</button>
    )
  }
  let resetBtn = null
  if (!assessmentState.showModify && assessmentState.answered &&
    owner && !processing &&
    (!assessmentState.canAnswerAgain || assessmentState.answerFullyCorrect)) {
    resetBtn = (
      <button
        className='reset-button codio-assessment-button'
        onClick={onResetButton}
      >Reset</button>
    )
  }

  let checkBtn = null
  if (!assessmentState.showModify && useSubmitButtons) {
    const caption = window.codioAssessmentsHelper.getButtonCaption(
      assessmentOptions,
      assessment.source.maxAttemptsCount,
      assessmentState.usedAttempts
    )

    checkBtn = (
      <button
        className='check-button codio-assessment-button'
        onClick={onCheckButton}
        disabled={assessmentState.isDisabled}
      >
        {caption}
      </button>
    )
  }

  return (
    <div className="codio-assessment codio-assessment-fill-in-the-blanks">
      {name}
      <div className="codio-assessment-content">
        <div className='codio-assessment-instructions'>
          <div
            className='instructions-text'
            dangerouslySetInnerHTML={{__html: assessment.source.settings.instructions}}
          />
        </div>
        <div className="codio-assessment-answers">
          {getBlanksText()}
        </div>
      </div>
      <div className="codio-assessment-guidance-block">
        {renderGuidance(assessmentState.answered)}
      </div>
      <div className="codio-assessment-footer">
        {unBlockBtn}
        {checkBtn}
        {resetBtn}
      </div>
    </div>
  );
}

export default Assessment;


