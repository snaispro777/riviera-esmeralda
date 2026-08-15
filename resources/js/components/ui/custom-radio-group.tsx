import { styled } from '@mui/material/styles';
import RadioGroup, { useRadioGroup } from '@mui/material/RadioGroup';
import FormControlLabel, {
    FormControlLabelProps,
} from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';

interface StyledFormControlLabelProps extends FormControlLabelProps {
    checked: boolean;
}
interface CustomRadioGroupProps {
    data: any[];
}
const StyledFormControlLabel = styled((props: StyledFormControlLabelProps) => (
    <FormControlLabel {...props} />
))(({ theme }) => ({
    variants: [
        {
            props: { checked: true },
            style: {
                '.MuiFormControlLabel-label': {
                    color: theme.palette.primary.main,
                },
            },
        },
    ],
}));

function MyFormControlLabel(props: FormControlLabelProps) {
    const radioGroup = useRadioGroup();

    let checked = false;

    if (radioGroup) {
        checked = radioGroup.value === props.value;
    }

    return <StyledFormControlLabel checked={checked} {...props} />;
}
export default function CustomRadioGroup({data}:CustomRadioGroupProps){
    return (
        <RadioGroup className={'flex main-gap'}>
            {data && data.map((item:any) => <MyFormControlLabel value={item.value} label={item.label} control={<Radio />}/> )}
        </RadioGroup>
    );

}
